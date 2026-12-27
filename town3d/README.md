# The whole-town 3D models

Two models, each separate from the weather's own scenes of the same place (which are built inside `app.html`):

- **Inverloch** (this folder): the whole town, behind **Virtually explore Inverloch** and
  **Admin > 3D scenes > Inverloch 3D model**.
- **Moorooka** (`moorooka/`): the suburb and its edges, a 3.3 km square, behind **Virtually explore Moorooka**
  (in Moorooka News, and wherever Moorooka is the chosen area) and **Admin > 3D scenes > Moorooka 3D model**.

| File | What it is |
| --- | --- |
| `inverloch-model.js` | The Inverloch model as one script (`window.InverlochModel`), with its own copy of three.js |
| `height.png` | Terrain heights, including the Anderson Inlet sandbars |
| `ground.webp` | Ground colour: land cover, sand, paddocks, roads |
| `detail.json`, `detail-*.webp` | Sharp close-up ground for the town centre and Norman Road (`-lo` = half size, for older phones). Optional: without them the ground is the one picture |
| `town.json` | Streets, mapped buildings, generated houses, trees, cars |
| `moorooka/moorooka-model.js` | The Moorooka model as one script (`window.MoorookaModel`), with its own copy of three.js |
| `moorooka/height.png` | Terrain heights, from the river flats up to Toohey Forest |
| `moorooka/ground.webp` | Ground colour: lawns, tree cover, sealed ground, streets, rail beds |
| `moorooka/town.json` | Streets, railway, every surveyed building with its roof height and colour, trees, cars, back fences |
| `moorooka/detail/` | The ground at twice the sharpness, in 16 tiles. The model fetches the ones nearest the camera (not on the slowest devices) |
| `moorooka/surface/` | What the ground is made of (lawn, asphalt, concrete) across the whole model, in 256 blocks of about 206 m (0.2 m detail), with `index.json` listing them and holding the car parks' painted lines. Fetched only close to the ground, four at a time, on devices that can draw it (see below) |
| `moorooka/yards.bin` | What stands in the backyards: pools, clothes lines, sheds, trampolines, tanks, outdoor settings, bins (and where each set stands at the kerb on bin night), letterboxes, front fences, shrubs, the odd dog (about 27,000 things, 330 KB). Fetched once the model is up, not on the slowest devices; only the yards near the camera are built |
| `moorooka/floods.json`, `moorooka/flood-1974.png`, `flood-2011.png`, `flood-2022.png`, `flood-aep1.png`, `flood-aep2.png`, `flood-aep5.png`, `flood-aep02.png` | Moorooka's floods: what they were, and each one's water levels. Fetched only when Flood is used |

Nothing here is downloaded until someone opens a model. `build.py` copies this folder into the site.

The Logan map, a whole city with its floods, is in `logan/` with a README of its own. It is opened and flown by the
same code (the third entry in `TOWNS`).


## Where to start (24 December 2026)

Ash: "Create a pick list of places to start with small icons that show a ground view look at the place. Add 6 well known spots". Inverloch's
start card has six picture buttons (`START_SPOTS` and `spotTiles` in `app.html`): the town centre (where you start anyway), the boat ramp, Eagles
Nest from its lookout, the skate park, the Environment Centre and the for sale house you can walk into (1 Albatross Drive). They're in Settings too,
under Go to a place, as the start card isn't shown once you've a name and controls. The pictures (`town3d/start/`, 360 x 240, 42 KB for the six) were
taken in the town from the very spots, 2.2 m up; if a place changes, take its picture again and raise the `?v=` in `spotTiles`. Another town gets
them by adding its list.

Moorooka has six too (25 December 2026): the vet (where you start anyway), the shops, Woolworths' front, the skate park, Pegg's Park and the Magic Mile.
Their pictures are in `town3d/moorooka/start/` (60 KB for the six), taken from the very spots by `node tools/moorooka/start_pictures.cjs`, which reads the list
in `app.html` and says if anything solid is within 40 cm of where you'd stand. Take one again when its place changes.

## How the app uses them

`app.html` (search for `townModelOpen`; the two models are listed in `TOWNS`) opens the weather's 3D view on the
place, goes into Explore, and lays the model's canvas (`#bsTown`) over the weather's. If the model cannot load,
Virtually explore carries on in the weather's own town.

Every frame the app passes the camera Explore is moving to `model.setCamera(...)`, and the time slider to
`model.setMinutes(...)`. The app owns the camera in both modes:

- **Walk** (how it opens: Inverloch at the clock, Moorooka at the shops on Beaudesert Road): Explore's sticks and
  keys, with your eyes 3 m above the ground, following it up hill and down.
- **Fly**: rises above where you were standing. The sticks fly, Up and Down sit between them, and the view itself
  can be dragged (pinch or scroll to zoom, two fingers or right-drag to turn). Inverloch's tide slider shows here;
  Moorooka has no tide, so it has none. Going back to Walk puts you down on the ground you were looking at.
- **Jump to…** lists the model's own places (and, in Inverloch, the clock, the bakery, the war memorial and
  Norman Rd). Walking, it stands you there; flying, it shows the place from above. Moorooka's model gives each place
  a spot on the kerb of the nearest street to stand on; Inverloch's stands you a few steps back from the place.
- **The town centre round the clock and number 11 Norman Road** are copied out of the weather's Inverloch when that
  model opens (`townModelGuests`) and stood in the model where they really are. The weather's scenes are not changed.
  The clock's hands and lit faces, the flags, the koala, the wombats and the windows' glow keep following the
  originals. Moorooka has no guests of this kind.

### Bunurong Environment Centre, Ramsey Boulevard

The whole building is `invBunurongCentre` in `app.html`, in place of OpenStreetMap's outline (which the model drew as one grey two-storey box). It was first built from Ash's photos of 14 December 2026 and rebuilt all the way round from his photos of 19 December 2026, which put the front on the other side.

- **Evidence.** 21 photos supplied by Ash for modelling, taken 19 December 2026 between 8:40 and 8:59 am on a Samsung Galaxy S23, each with its GPS position and compass bearing. Kept out of this repository. They cover every side: the north front (shop, deck, Shell Museum), the west front to Ramsey Boulevard (the Society's Education Activities), the car park side (toilets, charger and bays) and the east wall from the vacant land at 16 The Esplanade. Their GPS positions sit about 4 to 5 m west of where the views show they were taken, so placement follows what each photo shows.
- **What they show.** The shop's glazed doors stand behind a timber deck about 3 m deep on the north face, under BUNURONG ENVIRONMENT CENTRE, with the Shell Museum and Discovery Room beside it to the west over a covered walk; OpenStreetMap's main entrance node ([11897542004](https://www.openstreetmap.org/node/11897542004)) is on that face too. The west end, to Ramsey Boulevard, is the South Gippsland Conservation Society's Education Activities in stained timber glazing, with the fish panel, the albatross bench and the tree mural out the front and a flower mosaic wall round the corner. The car park side is the public toilets under a raised lantern roof. The east wall is plain grey block, 19 courses (3.8 m) to its parapet. Solar panels, a hot water panel and a flue on the roof; on the vacant land, five water tanks in cages and a tall sign pole with blank boards.
- **Estimates.** Lengths along each front come from the photos (sign bands, posts and doors measured against each other), within OpenStreetMap's outline ([472789980](https://www.openstreetmap.org/way/472789980)). Heights, the lantern's size and place, the roof fittings and the planting are estimates. Interiors are pictures behind the glass. The deck, the covered walks and the north-west corner passage can be walked; the building itself is solid.
- **Its size (23 December 2026).** Ash, with an orange line across the roof and a satellite picture: "the orange line shows a building which has been removed, remove right of the orange line. Then scale the environment centre correctly". It is 24.2 m long, not 34, and 25 m deep over the south wing. `E`, `W2`, `S1`, `S2` and `B0` at the top of `invBunurongCentre` are its lines. His picture was laid over the map's streets to read the sizes (about 3 px to the metre, so good to half a metre), and it also put the lantern roof, the two slanted solar rows and the bays in their places: the bays are up against the car park's lane, with a 5 m walk to the toilets. OpenStreetMap still has the old, longer outline, so `INV_BUN.wings` stays as it was: it clears the model's grey box.
- **Charging court.** The Chargefox station ([12869788102](https://www.openstreetmap.org/node/12869788102): one CHAdeMO and one CCS lead, 60 kW) stands on the footpath along the toilets at the head of its two green bays, facing them, as the photos show (`INV_BUN_CHARGER`). The map node is 2.6 m out in the car park, where a car parks. Beside the green bays: the shared zone striped yellow with its blue bollard, the accessible bay, and the grey cabinet with two yellow bollards by the footpath. That row is asphalt, where the town drew pale paving. [Bass Coast EV project](https://engage.basscoast.vic.gov.au/electric-vehicle-charging-stations) · [March 2026 opening](https://www.sgst.com.au/inverloch-ev-recharge-station-open-for-business/)
- **The kerbside bays out the front (23 December 2026).** Ash: "fix these carparks". Five bays of 6.5 m on the straight bit of kerb (`V0` to `V1` in `invBunurongCarPark`), a straight line fitted to the kerb and moved out 2.3 m, ticks up to the channel. Beside them a strip of asphalt covers the step where the street's two lanes run together, whose edge showed as a thin pale line.
- **The Qantassaurus.** A Qantassaurus intrepidus stands on the lawn in front of the north front (`TOWN_QANTY_HOME`, `townQantyParts` and `townQantyPet` in `app.html`). Since 23 December 2026 (Ash: "render the invy dino as the real size, lets make him follow me like arlo does in moorooka. instead of being driven") he is life size, about 1.8 m long and 1 m tall (`TOWN_QANTY.size` scales the older, rideable shape), has no saddle, and isn't a vehicle. Dino, come! (H), or Follow me over his head, brings him along; he keeps 7 to 11 m ahead where you can see him, goes round walls (`T.invStatic`), catches up from 50 m, and Dino, home sends him back. Other players see each other's, on the channel Moorooka uses for Arlo. Qantassaurus is known only from lower jaws found at Flat Rocks, near Inverloch, from 1996 and named in 1999, so his body follows his close relatives. While he's with you on foot, a fact about the real finds round Inverloch comes up every 30 s, each once a visit; on a phone a long one comes in two halves (`townQantySay`). [Australian Museum](https://australianmuseum.net.au/qantassaurus-intrepidus) · [Galleonosaurus, Journal of Paleontology 2019](https://doi.org/10.1017/jpa.2018.95) · [Inverloch's dinosaur sites, RACV](https://www.racv.com.au/royalauto/travel/victoria/searching-for-victorias-dinosaurs.html)
- **Cost.** About 4,300 triangles in six draw calls, one 1024 px picture for the signs and murals (the 14 December build had a 1024 by 512 one) and a small block-coursing picture. Built once when the town opens.

The figures below are from Bangerz's earlier entrance and charger (v48), before this rebuild.

On a matched 30-second, 124 m camera replay, v48 Medium at a fixed 553 × 1,014 pixels rendered 57.77 frames/s before and 56.49 after. Median frame intervals were 16 ms in both runs and p95 went from 30 to 31 ms. Cold transfer grew by 2,411 gzip-equivalent bytes across the same 12 requests. The moving replay made zero further requests. These are single Chrome mobile-emulation runs on an RTX 5070 Laptop GPU. [Before and after views](../tools/streetscapes/bunurong-comparison.webp) · [Replay route and camera poses](../tools/streetscapes/bunurong-route.json)

### Inverloch's town centre

The block round the clock comes across whole (`townModelBlock`): the Hub and library, the war memorial, the shops
along Reilly Street and on both sides of A'Beckett Street (the bakery among them), with their verandahs and signs,
the streets, footpaths, parked cars, lamps, banners and trees. Its outline is `TOWN_BLOCK` in `app.html`, in the
weather town's own metres. Inside it the model keeps only its ground, so nothing is shown twice.

The model adds a few things of its own there (`townModelExtras`). The corner of A'Beckett and Reilly Streets is
laid out as it really is, checked against Google Maps satellite imagery: one brick plaza with the war memorial at its
lawn end and the Rotary clock a few metres on, by the zebra crossing, the four mosaic blocks between them. (The
weather's town has the clock where the memorial belongs and the memorial up by Reilly Street; in the model both are
moved, see `TOWN_PLAZA`, `TOWN_MEMORIAL` and `TOWN_CLOCK` in `app.html`.) Also tables and chairs outside the bakery
and The Larder, a sandwich board for each named shop, and the signs at the zebra crossing. Round the clock and round
number 11 the model is asked for street-level detail (`detailLatLon`): cars with proper shapes, a letterbox and bins
out the front of the houses, and power lines along the streets.

The weather's town is flat and the model's ground slopes, so each shape is handed over with heights measured from
the ground and the model lays it down along the terrain. Anything added to the weather's town centre later shows up
in the model too, as long as it stands inside the block.

## An old saved copy never opens (24 December 2026)

Ash's iPhone closed Inverloch, then opened a 17-day-old copy of the page (`bd456ad`) with the old spinner and the old town. The app's own check
(`checkBuild`) did hear of the newer version, but the town was open by then, and a town never reloads mid-game. So a small script at the top of
each page (`STALE_GUARD` in `build.py`) asks `version.json` straight away and goes to the live page if that was built later (`at`, and the
`an-at` meta). It acts only while the loading screen is up, once for each version, and keeps the rest of the address (an invite link). `sw.js` tries the
live page before its saved copy even when the phone says it's offline.

**Where the old copy comes from (25 December 2026, Ash: "Y loading old model occasionally?").** The iPhone's own browser store. WebKit "never
revalidate[s] in the case of a history navigation" (`NetworkCache.cpp`): a tab the phone closed and reopens gets the page it kept, whatever its age. Copies
kept before 24 December have no `STALE_GUARD`, so they stayed old. `sw.js` (`rescue`) now sends those to the live page: every page asks `version.json` with
`&g=1`, so one asking without it while its model loads is an old copy. **Keep the `&g=1` on every `version.json` a page asks for**, or that page is
taken for an old one and loads twice.

## Moorooka close up

So the suburb holds up from walking height (none of this is on the slowest devices' cut-down version except the
ground texture and the cars):

- **The ground:** within about 300 m of the camera the ground picture's pixel edges are roughened and texture is
  added: clumps, blades and dry patches on lawn, stains and grit on sealed ground and on the streets. Generated in
  the model's shader, not surveyed, and no extra download.
- **Kerbs and footpaths:** a kerb on every street; a concrete footpath beyond a grass strip on both sides of the
  bigger streets and one side of local streets. Generated: which streets really have a footpath is not surveyed.
- **Cars:** sedans with a sloping bonnet and boot, a glazed cabin, round wheels, bumpers, plates, door seams and
  lights, in place of the earlier blocks. Generated.

- **Ground tiles load a strip at a time:** the sharper ground tiles near the camera used to arrive whole, which
  held up a frame each time (a tile is 16 MB once unpacked). Each tile is now fetched and unpacked on a worker and
  sent to the graphics card a few strips per frame, and while tiles are on their way a tiny spinner turns in the
  bottom right corner of the model (Ash: "make it just a tiny spin in corner"). Screen readers are still told
  "Loading sharper ground", and it stands still for people who ask for reduced motion.

## Moorooka in close detail, the whole suburb

The detail of the Browns Plains block in Logan, done across all of Moorooka (Ash: "Do the same over all of moorooka",
"Consider lag", "There are mistakes in roads and paths to fix up"). The ground is inferred, not traced: no imagery
(Ash's rule for Moorooka's ground). The one exception Ash agreed to is pools, read off the aerial photograph.

- **The ground everywhere** (beyond the designed square, which stays as `design.py` drew it): every street at its
  width with rounded corners, lawn verges, footpaths on the sides that have them carried round corners, crossovers,
  and on each property by what stands on it: a house gets a driveway (down the side with room for a car, else to a
  garage in the house), most a path to the front door, a garden bed along the front and a patio out the back; units
  share a driveway; shops, works and schools get asphalt round the buildings with lawn beyond; parks are lawn, bush
  floor under thick trees; the railway sits on ballast. `tools/ground/suburb_ground.py`.
- **Streets fixed:** outside the designed square every local street was drawn at a 7.2 m default and every
  connector at 6 m, so verges were far too wide. Each now gets 52% of its own road reserve (property line to property
  line), between 7.2 and 10.6 m, which is what the designed square's measured streets come to. Footpaths no longer
  run down the median of a divided road (Beaudesert Road), local streets have one on the side with the wider verge,
  and the raised footpath strips are hidden wherever the ground draws its own (they used to double up).
  `tools/ground/suburb_streets.py`.
- **Cars:** those at the kerb moved out with the wider streets, those left on lawn by the new ground gone, and a car
  on about half the side driveways and a third of the garage ones. `tools/ground/suburb_cars.py`.
- **Backyards** (`yards.bin`, `tools/ground/suburb_yards.py`): 336 pools from the photograph, each with a concrete
  surround and a black pool fence; the rest placed by rule on the ground plan, never on a building, a driveway, a
  pool or a tree, the same every time.
- **People walking** the footpaths near the camera, about a third with a dog on a lead. Generated as you go.
- **Lag:** the yards are built only within about 220 m of the view (140 m on phones), a 90 m cell a frame, and let go
  behind it; none above about 330 m. Walkers are a handful of draw calls in all and only show below 240 m. Nothing new
  on the slowest tier. The ground blocks are fetched four at a time as before (about 75 KB each).

## Moorooka's ground drawn by kind (a pilot)

Around Moorooka Square and the Beaudesert Road shops (about 825 m square) the model knows what the ground is made
of: lawn, asphalt or concrete, sorted from the 10 cm Queensland aerial photograph. It does not show the
photograph. It draws each kind itself with a generated surface (blades and dry patches, aggregate and cracks,
weathered concrete), so the edge between a lawn and a path stays sharp however close you get, and nothing the
photograph caught on the day (parked cars, shadows) is painted on the ground. Car parks also get their painted
lines, found on the photograph.

- Each block stores, for each kind, how far every point is inside or outside it, at 0.4 m. Read back smoothly,
  the edge is good to about 20 cm. A block is about 120 KB to fetch and 1 MB on the graphics card (the reversed
  10 cm photo tiles were 16 MB each).
- What is none of the three (garden beds, bare earth) is drawn as soil and mulch. Close up, nothing in a block
  is the ground picture: Ash did not like pictures on the ground from near. Its broad colour still tints the
  lawn and soil (read very coarsely, so no pixels or blotches show), and from further off the picture takes over.
- Pools are not sorted yet, so a pool shows as soil.
- **Cars park properly** (in the pilot area): they stand in the painted bays found in each car park, square to
  the row, and along the street a little in from the measured kerb, facing the way the traffic goes. Cars that
  stood in a traffic lane, or loose in a car park whose bays were found, are gone. These are in `town.json`, so
  every device gets them.
- **Beaudesert Road is two lanes each way:** traffic on a one-way carriageway keeps to two lanes counted out
  from the median, and the kerb lane is left for parked cars. It used to spread over three.
- **Shop signs are twice as sharp**, and the cafe at Moorooka Square has its name. Only businesses seen in Ash's
  street photographs are named (the supermarket, the dental and medical practices, the cafe).
- **Streets and car parks are worked out, not copied patch by patch** (Ash: "do some inference to fix car parks,
  roads, footpaths"):
  - each street's carriageway is as wide as its asphalt really reaches either side of the surveyed centre line
    (1.5 m wider than the street data on average), so the kerbs stand on the real edge;
  - the verge, from the kerb to the property boundary, is lawn; a driveway is drawn where sealed ground crosses
    the whole verge; outside shops (a building on the boundary) the footpath is paved to the wall;
  - a footpath is drawn on the sides where the photograph shows one along at least a third of the street, at
    its usual distance from the kerb, and not on the sides where it shows none;
  - a car park is one surface (worn and patched asphalt is not concrete), and its bay lines are redrawn at a
    steady pitch with the gaps filled in; lines that fit no row are dropped.
  The street widths and footpath sides are in `town.json` (`footpaths`), so every device gets them.
- The edges are smooth curves, so square corners come out rounded, and a few patches are misread (worn asphalt
  as concrete, deep shade guessed from the ground beside it).
- Not every device gets it: never the slowest tier, a device reporting under 4 GB of memory, or one asking to
  save data; and only once the model has been seen to draw at 24 frames a second or better. If the rate falls
  away later, it is dropped and the model carries on as before. `?sharp=1` on the address forces it on,
  `?sharp=0` off.

## Moorooka's ground drawn by kind (a pilot)

Around Moorooka Square and the Beaudesert Road shops (about 825 m square) the model knows what the ground is made
of: lawn, asphalt or concrete, sorted from the 10 cm Queensland aerial photograph. It does not show the
photograph. It draws each kind itself with a generated surface (blades and dry patches, aggregate and cracks,
weathered concrete), so the edge between a lawn and a path stays sharp however close you get, and nothing the
photograph caught on the day (parked cars, shadows) is painted on the ground. Car parks also get their painted
lines, found on the photograph.

- Each block stores, for each kind, how far every point is inside or outside it, at 0.4 m. Read back smoothly,
  the edge is good to about 20 cm. A block is about 120 KB to fetch and 1 MB on the graphics card (the reversed
  10 cm photo tiles were 16 MB each).
- What is none of the three (garden beds, bare earth) is drawn as soil and mulch. Close up, nothing in a block
  is the ground picture: Ash did not like pictures on the ground from near. Its broad colour still tints the
  lawn and soil (read very coarsely, so no pixels or blotches show), and from further off the picture takes over.
- Pools are not sorted yet, so a pool shows as soil.
- **Cars park properly** (in the pilot area): they stand in the painted bays found in each car park, square to
  the row, and along the street a little in from the measured kerb, facing the way the traffic goes. Cars that
  stood in a traffic lane, or loose in a car park whose bays were found, are gone. These are in `town.json`, so
  every device gets them.
- **Beaudesert Road is two lanes each way:** traffic on a one-way carriageway keeps to two lanes counted out
  from the median, and the kerb lane is left for parked cars. It used to spread over three.
- **Shop signs are twice as sharp**, and the cafe at Moorooka Square has its name. Only businesses seen in Ash's
  street photographs are named (the supermarket, the dental and medical practices, the cafe).
- **Streets and car parks are worked out, not copied patch by patch** (Ash: "do some inference to fix car parks,
  roads, footpaths"):
  - each street's carriageway is as wide as its asphalt really reaches either side of the surveyed centre line
    (1.9 m wider than the street data on average), so the kerbs stand on the real edge;
  - the verge, from the kerb to the property boundary, is lawn; a driveway is drawn where sealed ground crosses
    the whole verge; outside shops (a building on the boundary) the footpath is paved to the wall;
  - a footpath is drawn on the sides where the photograph shows one along at least a third of the street, at
    its usual distance from the kerb, and not on the sides where it shows none;
  - a car park is one surface (worn and patched asphalt is not concrete), and its bay lines are redrawn at a
    steady pitch with the gaps filled in; lines that fit no row are dropped.
  The street widths and footpath sides are in `town.json` (`footpaths`), so every device gets them.
- **Every property is drawn as a plan, not as a picture** (Ash, after the last round: "Paths and roads grass
  still don't make sense. Use inference"). The wavy blobs of lawn, concrete and soil were mostly tree canopy read
  as lawn, and each property copied patch by patch. Now:
  - a tree's canopy (darker and rougher than mown grass) is not lawn. Like deep shade it hides the ground, which
    is filled in from beside it and is not counted as evidence of anything;
  - a property has one main surface: lawn for a house and its yard, asphalt for a car park, concrete for a paved
    yard, whichever covers most of the open ground that shows;
  - whatever else is there (a drive, a patio, a lawn beside a car park) is drawn as rectangles, square to the
    property or along the piece's own length. Garden beds, bare earth and pieces that fit no rectangle take the
    main surface;
  - the street land left over between the streets, verges and properties (corners, parking lanes, traffic
    islands) is done the same way, square to the street beside it.
  So a curved drive or a round garden bed comes out squared off, and a small path or bed (under 6 to 10 square
  metres) is not drawn at all.
- The edges are smooth curves, so square corners come out rounded, and a few patches are misread (worn asphalt
  as concrete, deep shade guessed from the ground beside it).
- Not every device gets it: never the slowest tier, a device reporting under 4 GB of memory, or one asking to
  save data; and only once the model has been seen to draw at 24 frames a second or better. If the rate falls
  away later, it is dropped and the model carries on as before. `?sharp=1` on the address forces it on,
  `?sharp=0` off.

- **Reviewed: designed, not traced** (Ash, 13 November 2026: "infer correct design of car parks, driveways, roads,
  footpaths ... removing the literalness in the place of inferring something that makes sense"). After the plan
  above, `scripts/moorooka/design_lots.py` in `ai-forge` draws each block as it would have been built:
  - a house block is a lawn with one driveway, 3 m of concrete square to the street, with its crossover across the
    verge. It goes where the photograph shows the most sealed ground along the frontage, or else down the wider
    side of the house if a car fits, and runs into the garage or 6 m past the front of the house. Concrete right
    against the house (8 m2 or more) stays as a patio; everything else on the block is lawn;
  - units and townhouses share one 3.5 m driveway down a side of the block to the last of them;
  - any sealed ground off the street of 500 m2 or more is an asphalt car park (pale asphalt was read as concrete);
  - blocks it can't read (shops, yards, blocks behind others) keep the plan above.
- **Tidied by inference only** (Ash, 13 November 2026: "Dont use images, dont use a satellite, infer only. Make the
  smallest change you can to make things sensible like connected roads, paths, no random grass patches").
  `tools/ground/` works only from the street lines, property boundaries, buildings and the plan itself:
  - verges are read a metre at a time along each side of each street: asphalt to the kerb for 4 m or more is an
    entry, anything shorter is lawn, and lawn gaps under 3 m inside an entry are asphalt. Concrete is left alone;
  - on a property that is mostly sealed (a car park), lawn scraps under 150 m2 and loose concrete under 20 m2 are
    asphalt; so are lawn scraps under 60 m2 ringed by asphalt on street land;
  - footpaths are joined up along each street: main roads have one both sides the whole way, gaps under 60 m are
    filled, a side with a path on 60% of it gets one the whole way, and a lone path under 30 m goes. A new path
    sits 2.3 m from the kerb, or in the middle of a narrower verge;
  - roads were already joined up and are unchanged.

- **Designed at 0.2 m** (Ash, 13 November 2026: "Still tonnes of mistakes. Fix em up! Infer. Draw road lines. Fix
  paths. Fix roads, fix grass fix car placement, fix concrete, fix barriers, improve res"). `tools/ground/design.py`
  redraws the square's ground at twice the sharpness (blocks of 1024 px), from the street lines, property boundaries,
  buildings and the plan itself:
  - corners where streets meet are rounded (5 m), on street land only;
  - verges are read a metre at a time: paved to the property line (6 m or more of concrete), driveway crossovers (at
    least 3 m wide, kerb to property line), car park entries (4 m or more of asphalt), lawn everywhere else;
  - footpaths are drawn in the ground, 1.3 m wide at the street's own distance from the kerb, across crossovers and
    entries and round the corners to meet the cross street's. Inside the square the model's raised footpath strips
    are no longer drawn (they stopped short at every corner); outside it they are as before;
  - bare earth patches under 150 m2 take the ground around them, and loose concrete and asphalt on house blocks is
    drawn as the rectangle it fills, square to the property.
- **Cars and fences** (`tools/ground/cars_fences.py`, the whole suburb): cars at the kerb are set square to the street,
  1.1 m in from the kerb and following its curve; none over the kerb, in a junction, across a driveway or car park
  entry, or on a verge. Fences across streets, through buildings or through car parks are gone.
- **The model's own code** (`moorooka-model.js`, patched): a dashed centre line on every street 6.5 m wide or more,
  broken give way lines where a street meets a bigger or equal one, and kerbs kept clear of every street's carriageway
  (they used to poke into junctions).

## Inverloch Industrial Estate wayfinding sign

The blue two-post sign on the south verge of Wonthaggi Road points westbound traffic toward the Bear Street approach
to Inverloch Industrial Estate. Its position (`145.720042, -38.627388`) and dimensions are estimates from two views,
with the anchor checked against the road edge. Authored geometry and canvas lettering use one batch, and only the
posts are solid. [Approach view](https://www.mapillary.com/app/?pKey=588735650795644) · [Close view](https://www.mapillary.com/app/?pKey=584548554484819) · [Mapillary CC BY-SA terms](https://help.mapillary.com/hc/en-us/articles/115001770409-CC-BY-SA-license-for-open-data)

Both views were captured by maxim752 on 18 January 2025.

## Inverloch tidied by inference

Ash, 13 November 2026: "Do the same for Inverloch, find things that look out of place and infer correctness". With
no imagery, only the street data, buildings and houses in `town.json` (`tools/ground/inverloch/fix_inv.py`):

- 57 street and path ends that stopped 0.3 to 6 m short of another street or path now meet it (a path runs to the
  kerb, a street to the other street's centre line). Roundabouts and closed loops are left alone;
- 46 trees whose trunks stood inside a house or on a path, lane or driveway are gone;
- 2 caravan-park cabins standing on a road are gone;
- checked and fine as they were: no grass islands inside car parks or paving in the close-up ground, every painted
  road matches a street, no houses on streets or overlapping, no parked cars off sealed ground.

## Inverloch: Norman Road rebuilt house by house (24 November 2026, a test run)

Ash, 24 November 2026: "list every single building in Inverloch. Use google maps and google satellite to rebuild each building
ensuring you use low res ... Do a test run just on Norman Rd now", "Make sure you use street view pictures", "Don't alter 11 Norman
Rd". `inverloch-model.js` ?v=25, built from ai-forge `src/features/inverloch3d/designed.ts`:

- The model's 5,712 houses were made up (`build_stage2.py` places them along streets). OpenStreetMap has only 311 real outlines.
- On Norman Road (Florida Avenue to Evergreen/Ebor Avenue) the 34 made-up buildings (26 houses, 8 sheds) whose nearest street is
  Norman Road, within 45 m, are gone, and 24 real ones stand in their place. Each outline is traced from the Google satellite picture (a flood fill on the roof
  from a seed, then the smallest rectangle round it); its walls, roof shape, storeys, colours and verandah, balcony or garage door
  come from Street View (October 2025), or from the satellite colours where bush hides it from the road.
- Same low-poly kit as the made-up houses (a box, a hip, gable, skillion or flat roof, windows as flat panels), so it opens as fast.
- Number 11 is the app's own and is untouched: nothing new stands in its lot, and the made-up houses within 24 m of it are still
  left to the app. Number 13 is drawn 7.8 m wide, not about 11 m, because number 11's lot in the game is wider than the real one.
- East of Ebor Avenue (the Beach Avenue units and the building site at 3 Norman Road) is as it was.

### Ramsey Boulevard and The Glade

The foreshore pilot links the roadside approach to the shared path, the timber connector and The Glade picnic shelter. It adds concrete joints and timber seams over the existing pavement, and uses Explore's terrain fit for those details and the shelter floor. The pilot adds two colour-batched meshes. The road network, town-centre handover, Esplanade Hotel and Norman Road keep their existing owners. The shelter replaces one native roof and its solid footprint with individual pier and low-wall colliders and passable bays. The roaming aircraft's nearby lawn stop is clear of the shelter.

- **Mapped alignment.** OpenStreetMap contributors, ODbL, [local map extract](https://api.openstreetmap.org/api/0.6/map?bbox=145.7271,-38.6363,145.7310,-38.6340). The concrete shared path uses [159254664](https://www.openstreetmap.org/way/159254664), [1570630145](https://www.openstreetmap.org/way/1570630145), and [1570626629](https://www.openstreetmap.org/way/1570626629), edited in October 2026. The forecourt and approach detail follows ways 842582869, 852240668 and 842578144. The [timber connector](https://www.openstreetmap.org/way/1117561267) was last edited in March 2023. Those are map edit dates. Joint and seam spacing are visual estimates.
- **Shelter.** The plan uses [OSM way 1117561260](https://www.openstreetmap.org/way/1117561260), mapped November 2022. The low metal roof and masonry piers use original geometry based on [photographs supplied by Travel Victoria](https://www.travelvictoria.com.au/inverloch/photos/) under its [photo reuse terms](https://www.travelvictoria.com.au/about/photos/). The [shelter view](https://www.travelvictoria.com.au/images/inverloch/photos/inverloch-028.jpg) has an unknown capture date and a server file date of December 2011. The [council's 2021 existing-site plan](https://hdp-au-prod-app-bass-engage-files.s3.ap-southeast-2.amazonaws.com/6316/4911/5881/BCDT_Masterplan_extract_web.pdf) identifies the shelter as site feature 6 on page 29. The roof pitch, pier sizes and floor finish are visual estimates. The park's current fittings and signs still need dated close-up photos.

### Norman Road from real outlines (25 November 2026, ?v=26)

Ash, 25 November 2026: "Okay try for Norman Rd". The traced rectangles are replaced by real building outlines from Overture Maps
(release 2026-11-18; here Microsoft's outlines from aerial photos plus a few from OpenStreetMap), read from Overture's open data by
range requests (one 600 MB file, 3.6 MB of it read). Street View still gives each house its walls, roof, storeys and extras.

- The outlines and the model's streets (OpenStreetMap) agree; Google's picture sits about 2.5 m off both (2.2 m west, 1.3 m
  north), so anything traced off Google's picture has to be moved by that much.
- An outline that isn't square is split into up to three square parts, each with its own roof, all on one floor level.
- Of the 24 houses, 22 have an outline. 23's units and 22's garage have none, so they keep the traced size. The outlines found
  three outbuildings as well.
- Some outlines are smaller than the roof seen from above (18, 17, 24), probably walls only, or part of the house missed.
- For the whole town: Microsoft's outlines put about 4,700 buildings where the model has its 5,712 made-up houses (and 311
  OpenStreetMap ones). Each would get its colours from the satellite, and Street View detail only where it matters.

### Norman Road in Explore v48

[Explore #400](https://github.com/Ashley-Pettit/3dModels/pull/400) brought the free-source roof, frontage and vacant-lot refinements to production. Production and [beta](https://ashley-pettit.github.io/3dModels/beta/inverloch/) serve the same v48 renderer bytes. The combined source [29f7d18](https://github.com/Ashley-Pettit/ai-forge/commit/29f7d18697fc381f8163f0f94ad73f0f71d0fef8) is in the [canonical renderer branch via #53](https://github.com/Ashley-Pettit/ai-forge/pull/53).

The original No. 13 exterior and full-street outlines first reached production via [Explore #381](https://github.com/Ashley-Pettit/3dModels/pull/381). The model revisions below record the evidence and changes that led to v48.

### 13 Norman Road exterior preview

Number 13 uses a single-storey L-shaped shell based on [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints)
(12 November 2026, Australia tile 311223133, CDLA-Permissive-2.0). The source shows a roughly 6.4 m-wide, 22.3 m-deep main strip, a wider
rear wing and an approximately 13 m street setback. The model shifts the outline about 1.25 m across the lot to fit the
[Vicmap Property](https://www.land.vic.gov.au/maps-and-spatial/spatial-data/vicmap-catalogue/vicmap-property) parcel (PFI 5283723,
State of Victoria, CC BY 4.0) and insets the modelled walls beneath the eaves. Microsoft estimates mean building height at 4.6 m.
The footprint west of this parcel belongs outside number 13.

The gables, roof metalwork, weatherboards, glazing, joinery and low planting are review fixtures. Their location and materials
need a contributor photo or survey with modelling permission before release. The 3D assets use original procedural geometry and
vertex colours. Number 11 is still drawn by Explore. The bundle is built from the source for revision 42 plus the number 13
change, using the same renderer build.

### Norman Road from Florida Avenue to the eastern dead end

The [Bass Coast Shire Public Road Register](https://www.basscoast.vic.gov.au/assets/general-images/Public-Road-Register-March-2024.pdf)
lists 275.4 m between Florida and Ebor Avenues and 95.6 m east of Ebor. The Explore review follows
both frontages over that entire run, including the dead end short of Surf Parade.

- 26 roofprints across 23 property groups use the [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints)
  Australian tile 311223133, release 12 November 2026, CDLA-Permissive-2.0. [Vicmap Address and Property](https://www.land.vic.gov.au/maps-and-spatial/spatial-data/vicmap-catalogue/vicmap-property)
  are State of Victoria data under CC BY 4.0. The centreline follows the existing OpenStreetMap geometry (ODbL).
- The facade kit models framed openings, sill depth, cladding, eaves and roof seams alongside the authored number 11 and 13 models.
  Mapped roof edges and cadastral placement are the evidence. Storey estimates, roof profiles, finishes and joinery are provisional.
  Street View and satellite were consulted in their viewer. No Google imagery or new Street View-derived features enter the candidate.
- The update includes 1A, 1B and 2B east of Ebor. Number 1–3 retains the current scene because the open source has older footprints.
  Number 23 keeps its existing placeholder pending a current, reusable footprint. Number 14A and number 19 have no matched roof and
  have been marketed as vacant. Number 14B overlaps number 14's record and shares its single roof. The corner houses at 2 Ebor Avenue
  remain in the scene. The formerly mislabelled outbuilding west of 13 is on number 15's parcel.
- The renderer uses the same revision-42 release source as the number 13 draft, with the two Norman Road patches.
  The candidate adds no media assets to Explore. The review captures and provenance are outside the delivery bundle.

#### Norman Road free-source pass (28 November 2026)

The [renderer source](https://github.com/Ashley-Pettit/ai-forge/commit/0e413f20504bddb45fc3ec002eb5a4c4b3c4cef1)
fits the 26 mapped roof envelopes to Microsoft's open estimates of mean roof height above ground. It weights the
roof planes by plan area and samples the existing bare-earth terrain under them. Number 13 uses the estimate for its
own L-shaped roof to adjust the existing gables within a small range. Bounds keep the fit from implying a measured
eave, pitch or ridge. Number 11's authored assets are outside this pass.

- The [January 2024 sale description for 2](https://www.realestate.com.au/sold/property-house-vic-inverloch-142967772)
  and [November 2021 sale description for 5](https://www.realestate.com.au/sold/property-house-vic-inverloch-137987198)
  establish two visible levels. Number 5's main entry is at the rear. The [7–9 listing](https://www.realestate.com.au/sold/property-house-vic-inverloch-148947500)
  and [15 listing](https://www.realestate.com.au/sold/property-house-vic-inverloch-135393894) support wider rear glazing.
  Exact opening, deck, carport and canopy positions remain uncertain.
- Where the model can fit a short entry against the rendered ground, it places supported treads. On steep or obstructed
  ground, a window bay replaces the illustrative floating doorway. Number 14 is the most visible example.
- Number 14A and number 19 use their Vicmap parcel rings to keep generated buildings off the open lots documented in
  the [14A land listing](https://www.realestate.com.au/property-residential%2Bland-vic-inverloch-204538948) and
  [19 property record](https://www.property.com.au/vic/inverloch-3996/norman-rd/19-pid-4519911/).
- The checked open footprint sources still lack current replacement roof outlines at 1–3 and 23. Those use the previous
  scene as a fallback. Roof finish and pitch remain illustrative elsewhere. The candidate uses original geometry and the
  existing ground and model assets.

#### Refined source plan for Norman Road and Inverloch

**Footprints and address matching.** Pull dated OpenStreetMap outlines and building parts through
[Overpass](https://wiki.openstreetmap.org/wiki/Overpass_API) before rebuilding each block. Keep current OSM footprints
and usable [building levels and roof tags](https://wiki.openstreetmap.org/wiki/Simple_3D_Buildings) where present.
Fill gaps with [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints) and
reconcile both sources against Vicmap parcels and addresses. Deduplicate building parts and parent outlines before
assigning collision. Track source release and imagery capture separately. Retain the OSM extract and its
[attribution and ODbL obligations](https://osmfoundation.org/wiki/Licence/Community_Guidelines/Produced_Work_-_Guideline).
On 28 November 2026, Overpass and the
[official OSM extract](https://api.openstreetmap.org/api/0.6/map?bbox=145.7096835,-38.6418871,145.7141878,-38.6392615)
returned four building ways in the corridor’s search bounds. All four sit outside the 30 checked Norman Road parcel records.
OSM gives address points for 1–3 and 23, so Microsoft still provides the draft’s 26 roofprints. Prioritise 1–3 and 23 for a
current licensed outline or permitted site survey.

**Ground and roof height.** The 28 November 2026 [ELVIS](https://www.ga.gov.au/scientific-topics/national-location-information/elvis-elevation-information-system)
query for the corridor returned ground DEMs and national coarse products. It exposed no downloadable
local roof-resolution DSM, DHM or classified point cloud. Victoria’s coverage index shows the
[2022 Inverloch survey](https://services-ap1.arcgis.com/P744lA0wf4LlBZ84/arcgis/rest/services/CIP_Elevation_Footprints/FeatureServer/0/53)
over the full route at 8 points/m² and an [older coastal survey](https://services-ap1.arcgis.com/P744lA0wf4LlBZ84/arcgis/rest/services/CIP_Elevation_Footprints/FeatureServer/0/246).
The [Digital Twin Victoria LiDAR programme](https://www.land.vic.gov.au/maps-and-spatial/imagery/elevation-data/major-lidar-projects/digital-twin-victoria-lidar-2021-24)
offers survey products through licensed providers. Verify flight dates against the delivered tiles.
The [open Victorian Coastal 2.5 m DEM](https://discover.data.vic.gov.au/en_AU/dataset/victorian-coastal-digital-elevation-model-2021-vcdem-250cm)
is another terrain and bathymetry source. Treat it as a grounding candidate where its local coverage warrants it.

Four street-centre spot checks from Florida Avenue to the dead end put the shipped raw terrain within 0.09 m of
the [Geoscience Australia 5 m bare-earth DEM](https://ecat.ga.gov.au/geonetwork/srv/api/records/22be4b55-2466-4320-e053-10a3070a5236).
Use the current ground grid for the Norman Road pilot and check model siting at wall corners and street approaches.
When a roof-capable survey with suitable reuse terms is available, align its ground and surface grids to the same
horizontal and vertical datum. Subtract the bare-earth surface for relative building height and fit roof planes
from classified building returns or a clear, sufficiently dense DSM. Reject canopy and isolated high returns.
Record eave and ridge separately where supported. Keep unresolved values provisional and apply the measured relative
height above Explore’s rendered ground.

**Roof attributes and imagery.** Sample 1–3, 13, 23 and a few controls through a small Geoscape Clip extract or
[Buildings API](https://api-docs.geoscape.com.au/guides/buildings/quickstart) request before committing to a licence.
Check coverage, capture dates, and populated eave and roof height, shape, slope and colour from the
[Height](https://docs.geoscape.com.au/projects/building_height_insight_pack/en/stable/index.html)
and [Roof](https://docs.geoscape.com.au/projects/building_roof_insight_pack/en/stable/index.html) Insight Packs.
The slope field describes the building’s maximum roof slope. Ridge positions and individual slopes need finer geometry.
Confirm that the agreement permits generated assets in both the review Site and public Explore. For broad roof colours,
use a dated aerial layer with derivative rights and sample the main roof away from trees and heavy shadows.
Evaluate [Vicmap imagery](https://www.land.vic.gov.au/maps-and-spatial/spatial-data/vicmap-catalogue/vicmap-imagery),
[Esri World Imagery](https://www.esri.com/en-us/legal/terms/web-site-service), and
[Nearmap](https://www.nearmap.com/au/legal/product-specific-terms) against those rights and actual local capture.
The [Vicmap imagery index](https://services-ap1.arcgis.com/P744lA0wf4LlBZ84/arcgis/rest/services/Aerial_Imagery_viewable/FeatureServer/0)
shows 10 cm South Gippsland and January 2023 Outer Melbourne East coverage at the Norman Road checkpoints.
Use those survey records to scope a licensed sample.
Nearmap’s [coverage map](https://www.nearmap.com/au/coverage) covers Norman Road in vertical imagery and 3D.
Check capture dates and permitted outputs for the specific products before relying on them.
Use [Google Street View](https://about.google/brand-resource-center/products-and-services/geo-guidelines/#street-view)
as a view or link in Google’s service. Its restrictions on creating data apply to this private review workflow too.
[Mapillary](https://help.mapillary.com/hc/en-us/articles/115001770409-CC-BY-SA-license-for-open-data) can supply CC BY-SA
photos where coverage exists. The Norman Road query found no frames, so start with contributor photos with modelling permission.

**Town centre detail.** Capture dated phone photos of the bakery and library façades, their returns and signs.
Use overlapping views and a scale reference for the clock and war memorial. Test a mesh export from
[RealityScan Mobile](https://www.realityscan.com/mobile) or [Polycam](https://learn.poly.cam/hc/en-us/articles/27756102599572-What-File-Types-Can-Polycam-Export)
on one object, then use the scan as a reference for a game-ready mesh. Use the [Victorian Heritage Database](https://vhd.heritagecouncil.vic.gov.au/about),
[Victorian War Heritage Inventory](https://www.vic.gov.au/victorian-war-heritage-inventory),
and [Bass Coast Shire heritage and planning material](https://www.basscoast.vic.gov.au/assets/general-images/05-2025-Heritage-Overlay-Audit.pdf)
to establish identity, site history and dated elevations where available. A permit drawing describes approved intent until
matched to the building on site. Business websites and social media help confirm current tenancy and signage. Obtain reuse
permission before incorporating their photos or artwork. Keep State Library Victoria material in a dated historic layer,
using each item’s [reuse terms](https://www.slv.vic.gov.au/help/copyright-legal-deposit/understanding-copyright/copying-re-use-without-librarys-permission).

Start with the Norman Road exceptions at 1–3 and 23, and use numbers 11 and 13 as reference buildings for the next roof
measurements and façade photo review. Run a small town-centre photo pilot with the bakery, clock, memorial and library
before expanding the same method block by block.
Record source, capture date, rights and whether each footprint, height and finish is measured, mapped or estimated.
Review the measured changes with the same street and aerial cameras as the v44 draft before extending their use.

## Inverloch Motel frontage

The fence at 39 Powlett Street follows roughly 77 m of the mapped Bass Highway frontage inside Vicmap parcel `5287818`.
It uses silver slats, clipped hedges, two palms and a locally drawn sign. The fence and hedges are solid and the service
driveway stays open. [Mapped fence](https://www.openstreetmap.org/way/988785313) · [Mapped driveway](https://www.openstreetmap.org/way/988183602) · [Vicmap Parcel](https://discover.data.vic.gov.au/en_AU/dataset/vicmap-property-parcel-polygon-with-parcel-detail) · [18 January 2025 view from the roundabout](https://www.mapillary.com/app/?pKey=1615864943147134) · [18 January 2025 view along the frontage](https://www.mapillary.com/app/?pKey=1669414413672530)

**Renderer prerequisite.** Merge this frontage after the live Inverloch renderer supports `PartSpec.lambertNoCast` in
`addParts`. The motel uses one opaque diffuse-lit batch with shadows received and casting disabled. Its slats dim with
the surrounding scene at 22:00. The preview used an isolated v48 renderer built from ai-forge source `09bf705` plus the
opt-in. A 114 m replay on desktop Chromium phone emulation at Medium (640 × 420 render buffer) measured 16 ms median
and 24 ms p95 scene-render intervals for both the preview and baseline `a4efe38`. The matched animation callback intervals
were 16 ms median and 18 ms p95. The renderer opt-in added 14 bytes to the gzip-compressed bundle.

## Inverloch's power poles cast no shadows

Ash, 13 November 2026: "remove power pole shadows from Inverloch". The timber power poles and their wires along the
streets (street-level detail round the clock and number 11) are now their own mesh, `power-poles`, a child of
`street-detail`, that does not cast shadows. Letterboxes and bins still do. The change is in the built
`inverloch-model.js` (`?v=14`); the matching source change, if the model is rebuilt from ai-forge, is in
`buildStreetDetail` in `src/features/inverloch3d/landmarks.ts`: draw the poles and wires with a second builder and
give that mesh `castShadow = false`.

## Moorooka's floods

**Flood** in Explore Moorooka works the way it does in the Logan model (see `logan/README.md`), through the same
code in `app.html`: a list of floods, the water rising to its peak,
and a card offering to fly to where it flooded if it did not flood where you are. The list has January 1974,
January 2011 and February 2022, and 1%, 2%, 5% and 0.2% AEP floods.

Three things are different, and Ash asked for each:

- The first press shows a notice that has to be accepted before the list opens: this is not official flood
  information, do not rely on this model, it is experimental, and it is not endorsed by Brisbane City Council.
- A banner says the same for as long as a flood is showing.
- There is no **Water** slider (the one that reads "At the peak" and lowers the water): the flood rises to its
  peak and stays there. Logan keeps its slider. It is `noFloodSlider` in Moorooka's entry of `TOWNS`.

The floods are **our own simulation**, not council mapping (Ash, 12 November 2026: "make it as accurate as possible
using your own modelling. Don't just use the council's existing mapping"). The code is in `tools/flood/` in this
repository, which also builds `moorooka/floods.json` and the `flood-*.png` files:

- **The ground:** the model's own 5 m terrain (State of Queensland survey), with buildings standing 2 m proud so water
  goes round them. Creek beds are graded through road and rail embankments where the survey shows the embankment
  but not the culvert under it.
- **The rain:** the Bureau of Meteorology's 2016 design rainfall for Moorooka, as a 3 hour storm in which every
  duration from 5 minutes to 3 hours reaches its design depth. Gardens and parks soak up the first 15 mm and 1 mm an
  hour; roofs and roads 1 mm. Stormwater pipes in the streets take up to 30 mm an hour to the nearest creek.
- **The water:** a 2D shallow-water model ("local inertial", the method in LISFLOOD-FP and in rain-on-grid models)
  moves the water over the grid for five hours. Water 10 cm deep or more counts as flooded.
- **Oxley Creek and the Brisbane River:** in big river floods they back up into the western flats. That level is
  worked out from the Bureau's recorded Brisbane City gauge peaks (1974, 2011, 2022), raised for the distance up the
  river. It is the least certain input. Each design flood is the higher of its storm and a matching river flood.
- **Checked against council's mapping, not built from it:** see `tools/flood/README.md`.

Water from creeks that start outside the model's 3.3 km square is not included. If the 3D model is rebuilt from
`ai-forge`, keep these flood files: they come from `tools/flood/`, not from the model build.

## Where they come from

These files are built, not written by hand. The source is the `ai-forge` repository:

| | Inverloch | Moorooka |
| --- | --- | --- |
| model code | `src/features/inverloch3d/` (entry point `embed.ts`) | `src/features/moorooka3d/` (entry point `embed.ts`) |
| shared viewer | `src/features/town3d/` | `src/features/town3d/` |
| data pipeline | `scripts/inverloch/` | `scripts/moorooka/` |
| build | `npm run build:inverloch-embed` | `npm run build:moorooka-embed` |
| output | `dist-embed/` | `dist-embed/moorooka/` |

To update one, run its build there and copy its four files (and Moorooka's `detail/` folder) into its folder here. If the script changes, bump the
`?v=` on it in `TOWNS` in `app.html` so phones fetch the new one.

### The Esplanade boat ramp and west jetty

The new west jetty stands beside the existing launch ramp. It adds the pedestrian approach, a roughly 30 m main deck, steel handrails, solar fixtures, timber wave screens and a low landing extending about 15 m west from the outer end. Its walkable surfaces are registered at deck height with the Explore host. At higher tides the water stands above the lower landing. The main rail and entry bollards have collision, and the launch lanes and the Gippsland Ports jetty retain their existing models. **Jump to → Boat ramp jetty** starts by the new apron.

- **Mapped and photographed.** [OpenStreetMap slipway node 1969363650](https://www.openstreetmap.org/node/1969363650) and [east pier way 235753492](https://www.openstreetmap.org/way/235753492) anchor the setting. The west footprint is estimated against [BobTanGo’s 7 December 2025 aerial](https://commons.wikimedia.org/wiki/File:Inverloch,_from_above._December_2025.jpg), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Original vertex-coloured geometry represents that photographed layout. The aerial remains a source reference outside the runtime.
- **As-built chronology and levels.** [Bass Coast Shire](https://engage.basscoast.vic.gov.au/inverlochjetty) documents the new fixed jetty west of the slipway and wave screens. [Better Boating Victoria](https://betterboating.vic.gov.au/ramp-upgrades/inverloch/) documents the December 2024 reopening and the approach, grip mesh and handrail updates in early 2025. The [awarded council tender](https://www.basscoast.vic.gov.au/assets/agendas-minutes/agendas/Council_Meeting_-_17_April_202_ciBlYPw2NkGGDA_DFjMHtg_v1.pdf#page=43) specifies main and lower deck levels at +2.00 m and +0.70 m AHD. Explore applies its existing vertical scale to those levels. The local approach profile, exact deck outline, connecting steps and fitting dimensions are provisional. The existing ramp's bearing is approximate and is a separate survey item.

### The second boat ramp and the yacht club (23 December 2026)

Ash: "Fix the 2nd boat ramp and the area there", with a satellite picture and two orange lines for the ramp's sides. `town3d/inverloch-yacht-club.mjs` builds it, beside the car park
west of the main ramp: the ramp (`PLAN.ramp`, from the club's yard down to the sand, sides on his lines) and its rocks. The South Gippsland Yacht Club beside it was made up here from what its
roofs look like from above, until Rod photographed it the next day: it's in `inverloch-yacht.mjs` now ("Rod's list", below). `PLAN.sand` and `PLAN.scrub` stay, because the ground pictures were painted from them.

- **The model's own ramp** (the slipway point it was built with, 63 degrees off his lines) is left out when `globalThis.anOwnRamp` is set, which the app does once the new one has
  loaded (`apply_own_ramp` in `tools/lidar/model_lidar.py`; run it again after building the model).
- **The ground.** `python3 tools/inverloch/yacht_club.py <folder with the old pictures>` fits 24 heights in `height.png` so the ramp has something to lie on, paints sand and scrub into the
  ground pictures (the town centre's finer `detail-town-v2` pair too) and takes the lawn off the yard in the designed ground. It starts from the untouched pictures, so keep a copy of them from
  before 23 December 2026 (`git show 529f197e:town3d/height.png` and so on) if you change `PLAN` and run it again.
- **Gone:** OpenStreetMap's slipway path and the path along the back of the beach (it ran through the scrub and across the ramp), and the long barbecue shelter that stood where the
  club's boat rack is. (Rod's photos show a path on top of the bank west of the ramp, behind a rail fence, so 33 m of that is back, clear of the ramp, with rocks below it.)
- `tools/test-inverloch-yacht-club.mjs` checks the ramp only goes down, its sides, that nothing stands in it, and that the old one is off.

### Inverloch terrain-tiling trial

The v24 embed comes from [the terrain source revision](https://github.com/Ashley-Pettit/ai-forge/commit/0284c5a68b908fb85b75e46ba27c6fe7b08e3ee2) on top of
[the combined renderer](../CLAUDE.md#inverlochs-3d-model-build-it-from-the-full-source-only). Build it with `npm run build:inverloch-embed`.

`src/features/inverloch3d/terrain.ts` partitions the existing grid into sections of up to 128 × 128 cells. Each has its own bounds so a
street-level camera can skip land outside its view. In the full-town aerial view the renderer can submit all 42 land meshes and all 1,101,022
triangles. All sections use the same material, height samples, edge normals and world-space texture coordinates.
Walking, shoreline and tide calculations still use the original heightfield. The [ground-colour patches](detail.json) load as before.

## Credits

Inverloch: map data © OpenStreetMap contributors (ODbL). Elevation © Commonwealth of Australia (Geoscience
Australia) 2025, CC BY 4.0.

Moorooka: buildings, streets, railway, terrain and imagery © State of Queensland, CC BY 4.0. Parks © Brisbane City
Council, CC BY 4.0.

Each model shows its credit on screen.

## Moorooka: the designed ground is what every device draws

Ash (13 November 2026): "its a bit laggy, quite a few roads and pathways are broken. lots of wavey paths rather
than straight", and "the aerial photos are not by themselves reliable enough. After using them you need to infer
correctness". Two things were still showing the old ground painted from the photograph:

- **The clean ground dropped out when the phone was slow.** The ground blocks came in only after the model was seen
  to draw at 24 frames a second, and went again when frames were slow, so lag and wavy paths arrived together. Now
  they come in straight away and stay (still not on the slowest tier, a device reporting under 4 GB, or one asking to
  save data). Their cost, four texture reads, is nothing beside the model's geometry: drawing work per frame was
  counted in the version Ash called fast and in this morning's, and it was the same (about 1.4 to 2 million
  triangles in 30 to 55 draw calls at the highest quality).
- **The ground under the blocks was still the old painting.** `detail/*.webp` (0.4 m) and `ground.webp` (0.8 m) show
  wherever the blocks are not drawn: while they load, on the slowest tier, and from further off. They are now painted
  from the blocks themselves: sealed ground (streets, drives, footpaths, car parks) from the plan; unsealed ground
  keeps the old painting where it is green or water (parks, playing fields, bushland, creeks) and becomes plain lawn
  where it was a blot of grey, brown or pale. Made by `scripts/moorooka/ground_base.py` in ai-forge.

The blocks, `town.json` and `yards.bin` are untouched: they are the other Moorooka chat's (#53). On the slowest tier
only `ground.webp` is drawn, at 0.8 m, so the gain there is small.

**The crisp ground is drawn on the light setting too.** Since 13 November the app opens every phone on its light
setting (the model's lowest quality) and only moves to the sharp one if the phone holds 60 frames a second. The
ground blocks were left out of the lowest quality, so on most phones none of the designed ground was ever drawn:
only `ground.webp` at 0.8 m, which is where "edges soft and wobbly" came from. The model (script `?v=16`) now draws
the blocks on every quality setting, except on a device reporting under 4 GB of memory or asking to save data.

**Street corridors drawn exactly** (Ash, asked what was wrong: "edges soft and wobbly"). In the 240 blocks outside
the square round the shops (that square is the Awesome News chat's, redrawn in `tools/ground/design2.py`) the
street land is redrawn from the street centre lines by geometry: kerb lines as offsets of the centre line, true 5 m
arcs where two streets meet, the footpath as one 1.3 m band carried round each corner, and crossovers, car park
entries and paved frontages as straight-sided pieces square to the street. Their places are read from #53's blocks,
so driveways, cars and backyards still line up. Before, those distances were measured on a picture of the plan,
good only to half a pixel, which made footpaths and kerb lines lumpy. Properties are untouched. Made by
`scripts/moorooka/street_corridor.py` in ai-forge.

An alternative set of blocks for the whole suburb, worked out from the photograph first and then designed (real
driveways, car parks and footpath sides rather than ones placed by rule), is in ai-forge at commit 828c929 on
`claude/eager-bohr-p8oslj`. It is not used here.

## Street names in every model

Ash, 13 November 2026: "On each of the models I want to be able to turn street names on or off. Follow best practices
for this". The app draws the names over the model (`townStreetNames` in `app.html`), so Inverloch, Moorooka and Logan
follow the same rules:

- **The switch:** a signpost button beside Share in Explore, or **N** on a keyboard. Off to start with (Ash, 14
  November 2026: "Names start off"), and the choice is remembered on this device for every model (`localStorage` key `an3d-streets`). Logan's own chips for some of its
  main roads go off with the rest.
- **Where a name goes:** each street is joined up end to end and offered a name about every 120 m, on its straightest
  stretch. A name shows only where that stretch is long enough on screen to hold it. It runs along the street, never
  upside down and never steeper than 65 degrees.
- **How many:** main roads first, and readable from further off (motorways about 2.2 km, local streets about 500 m), so
  names thin out as you fly higher. At most 18 on a phone and 36 on a bigger screen. No overlaps with each other, the
  model's place names or the buttons and sticks. A street the model already names isn't named again. Names that are
  showing keep their place (no flicker) and fade in and out (not with reduced motion).
- **Walking:** only streets you could see, with no building in the way (from each model's building outlines), within
  400 m. Each nearby street is also named where it passes closest to a point 22 m ahead of you, so a cross street in
  front is named and the name slides along as you walk.
- **Data:** the same files the model loaded (`town.json`; Logan's `roads.bin`, `map.json` and, when you walk,
  `buildings.bin`), fetched from the same addresses so the browser has them cached. Paths, tracks and unnamed lanes get
  no name. Logan's setup runs in small pieces so the model keeps moving.

## Explore's top buttons

Ash, 14 November 2026: "Optimise top btn layout". The tools (Share, Street names, Tide, Time, Flood) sit in one pill,
built like Walk and Fly, so the top reads as a few groups: Exit explore, Walk or Fly, Jump to, then the height and the
tools. On a phone or tablet that is two rows. From 1000 px wide it is one row: Exit explore and the height on the left,
Walk or Fly in the middle, the tools and Jump to on the right (the CSS after `.bs-town-flood` in `app.html`).

## Moorooka: shops and places, straight footpaths, no stray lanes (14 November 2026)

Ash: "Add known businesses to moorooka. Do a google search for businesses and add the popular ones. For example make
the post office look like a post office. Fix up footpaths so that they don't end randomly. Make sure the footpaths use
straight lines not wavey", with no satellite images and minimal changes.

- **Shops and places** (`MOO_SHOPS` and `townShops` in `app.html`, placed by `tools/ground/shops.py`): eleven popular
  places from a web search, each on its own building's street wall (address point and lot from the Queensland address
  register). A sign on the wall (above the awning line on the Beaudesert Road strip, so it reads from across the street),
  and a "Shops and places" group in Jump to that stands you across the street looking at it. The post office has a red
  band and a red "POST OFFICE" sign with an envelope, and a red and a yellow post box at the kerb. Names only, no logos.
  The post office and the community centre were already in Jump to (the model's own places), so they only get the sign.
- **No stray lanes over the ground** (`moorooka-model.js`, `?v=17`): the model no longer lays its flat ribbons for
  lanes, tracks, footways and cycleways (classes 4 to 7) or their round end caps. The ground plan already draws them, and
  the ribbons sat on the terrain only at points a few metres apart, so they came and went through it as ragged pale and
  dark patches in car parks and on verges. Streets (classes 0 to 3), bridges, kerbs and line markings are as before. The
  matching source change in ai-forge is in `c_` (the streets builder in `scene`/`roads`): draw a ribbon only for a
  bridge or class 3 and under, and end caps only for class 3 and under.
- **The ground plan** (`surface/*.webp`): tidied by `tools/ground/tidy.py` (see its README).

## Moorooka: drawn by distance (the lag fix)

Ash, 14 November 2026: "Optimise around lag". Measured first: at the start point the model drew about 670,000
triangles a frame on the app's light setting and 3.4 million on a phone's sharp one, most of it spread over the whole
suburb whatever the camera could see. Every parked car was drawn in full (round wheels, mirrors, door handles:
984,000 triangles), every tree, every kerb (one piece, so never skipped), every fence, and on the sharp setting all
of it again for shadows. The model (script `?v=18`) now draws by distance:

| What | Near the view | Further off |
| --- | --- | --- |
| Parked and moving cars | in full, within 90 to 220 m | a 26 triangle body out to 800 to 1,600 m, then nothing |
| Trees | in full, within 200 to 480 m | a plain 8 triangle crown |
| Buildings | with windows and solar panels, within 260 to 700 m | walls and roofs only |
| Kerbs, fences (sharp settings) | within about 400 m | not drawn |
| Shadows | cast by what is near | none from the far versions |

(The smaller distance is the light setting, the larger the sharpest.) Nothing about the layout, the ground or the
data changes. Triangles a frame, same three views, before and after:

| Setting | Before | After |
| --- | --- | --- |
| Light, in the app (start point, a street on foot, from 420 m up) | 669,000 / 650,000 / 785,000 | 241,000 / 240,000 / 276,000 |
| Sharp on a phone, in the model's own viewer (start point) | 3,376,000 | 818,000 |

The work the page's own script does each frame for this is about 0.3 thousandths of a second.

## Moorooka: shop rows from photos, one road surface, footpaths to the corner (14 November 2026)

Ash: "Improve, fix roads, footpaths, add more businesses. No satitile photos for roads or footpaths. You can use real
photos to model businesses if you can".

- **Shop rows** (`MOO_FRONTS` and `townShops` in `app.html`, replacing `MOO_SHOPS`): each building's front is modelled as
  a row, from street-level photos (Google Street View, looked at for each row: who is there, in what order, what the
  front is like). Names are plain lettering in each business's colours, no logos. Kinds of front:
  - `strip`: glass shopfronts with a door each under an awning, the name on the awning's edge. Each shop steps down
    with the footpath (Beaudesert Road falls 0.8 m along 145-147), with a plinth so nothing shows under it.
  - `verandah`: the post office row at 131 (Butcher, Post Office, Domino's): a corrugated verandah on posts, a gable
    over the post office door with the red sign across it, and the red and yellow post boxes by the door.
  - `centre`: Moorooka Central (Commonwealth Bank, H&R Block, Aussie, Jao Jorm Thai): glass fronts, a canopy and one
    dark sign band.
  - `pub`: the Red Lion: name and TAB sign on the wall, and the low white wall of banners by the footpath.
  - `sign`: one sign on the wall (Rising Sun International Church, Starbucks, Vizzeto Woodfire, the community centre).
  New names this round: Butcher, H&R Block, Aussie, Jao Jorm Thai, a barber (two), Moorooka Mall (Ethiopian Village),
  A La Mode Hair & Beauty, Afro Restaurant, Ranchhod Arcade (Arhibu), an optometrist, Baba Burger, Zeitoon, the TAB.
  143 Beaudesert Road is an RSPCA op shop in the photos (it was listed as Salvos). Shopfronts whose name could not be
  read are left plain. Tenants change: check a row against a current photo before adding to it.
  The model's heights are metres AHD (checked: ground 41 to 47 m along the strip), which is how `eave` sets a wall's
  height.
- **One road surface** (`moorooka-model.js`, `?v=19`): the model no longer lays flat ribbons for any street, only for
  bridges. The ground plan already draws every road, and a ribbon over it showed as a second, darker road with a ragged
  edge, worst where streets meet. Line markings and kerbs used to sit 0.11 to 0.34 m up to clear the ribbons; they
  now sit on the ground (0.02 to 0.1 m). In ai-forge the matching change is in `c_` (the streets builder): draw a
  ribbon only for a bridge, no end caps, and the two lift tables (the road's, all 0.05, and the kerbs', all 0.02;
  `Vh` and `rv` in the `?v=19` bundle). It was patched onto the bundle built for the drawn-by-distance change above.
- **Footpaths to the corner** (`surface/*.webp`, by `tools/ground/tidy.py`): see its README.

## Admin mode: paint the ground and take things out (14 November 2026)

Ash: "can you an an admin mode here i can self add path, grass or road? if user is ash or ashley. Also delete cars or
people etc...". Moorooka only for now (it is the model whose ground is drawn by kind).

- **Who sees it:** the pencil in the tools shows when the name in Settings is Ash or Ashley (`isAsh()`), and the model
  has `setGroundEdits`. Everyone else sees no button. This is a convenience, not security: nothing a visitor does in
  their own browser reaches anyone else, because edits are only published by a pull request (below).
- **Tools** (`townAdmin` in `app.html`): Path (concrete, 1.3 m), Grass (2.5 m) and Road (asphalt, 6 m) paint by dragging
  on the ground: a straight line from where the finger goes down to where it lifts, or freehand (the toggle; freehand
  lines have their wobble taken out). Width with the minus and plus. Delete takes out the parked car or tree tapped, or
  one of Ash's own strokes; tapping a person keeps everyone from being drawn within 12 m of that spot (walkers are made
  up as you go, so there is no one person to remove). Undo, and the bin (asks once) to clear everything on the device.
- **Moving about with a tool on:** two fingers drag, turn and zoom the map when flying (the sticks hide to make room);
  when walking, the sticks stay and a finger on the view above them draws.
- **Where edits live:** on the device (`localStorage["an3d-edits-moo"]`), drawn straight away. Copy puts them on the
  clipboard with a line saying what they are. Ash pastes that to Claude; `python3 tools/town/add_edits.py <file>` adds
  them to `town3d/moorooka/edits.json`, which every copy of the app fetches and lays over the model. One edit to a line:
  to take a published edit back out, delete its line. Once an edit is published it drops off the device's own list.
- **In the model** (`moorooka-model.js`, `?v=20`; ai-forge `claude/moorooka-admin-mode`): `setGroundEdits(strokes)` lays
  strokes into the blocks of ground by kind as they come in (the same distance fields the plan uses, so edges are as
  sharp as the plan's; a block in view is fetched again when a stroke over it changes), `groundUnder(x, y)` and
  `pickThing(x, y)` say what a point on the screen is on, `setRemoved({cars, trees, people})` hides things by where
  they stand, and `frameCost()` gives the last frame's triangles and draw calls.
- **Limits:** painted ground shows where the ground is drawn by kind (within a few hundred metres of the view, on
  devices that draw it), not on the far ground picture. People only exist on the medium and sharp settings. Moving
  traffic, buildings, fences and what stands in backyards cannot be taken out yet. The road change of the round before
  (no ribbons) is now in the source too (`groundDrawsRoads`), and a car parked at the kerb sits on the ground.

## Pilot: number 6's neighbours in number 6's detail (14 November 2026)

Ash asked how long all of Moorooka would take in the detail of 6 Beaudesert Road and whether it could stay lag free,
then: do it within 40 m of number 6.

- **What is in it:** the five houses within 40 m of number 6's lot (1RP130916, 1RP65197, 2RP130916, 2RP65197,
  1RP57597), built by the same detailed builder as number 6: stumps and battens under a high-set house, weatherboards,
  windows with hoods, doors, front and back steps, a picket fence with a gate and letterbox where the lot fronts a
  street, paling fences down the sides and across the rear, a path to the front steps, a clothes hoist, shrubs.
- **How they were made:** by rule, with no imagery (ai-forge `scripts/moorooka/neighbours.py`, branch
  `claude/moorooka-neighbours-pilot` at `1db0312`): the lot from the cadastre, the house's outline, heights and roof
  colour from the survey. Wall and trim colours come by turn from a short list, and every house gets number 6's roof
  form: both are guesses. Their ground stays as the plan draws it. A 42 m by 6 m building on a sixth lot (3RP59613) and
  a 456 m2 one on a seventh are not houses and are left as the general model draws them.
- **Drawn by distance** (`?v=21`): each property is in full within 110 m (light), 160 m (phone sharp) or 260 m
  (sharpest) and a plain house of 21 to 29 triangles beyond.
- **What it costs** (`frameCost()` in the app, software renderer, so triangles not frame rates): the five cost 15,233
  triangles in full, 3,047 each on average (number 6 itself is 4,969). A frame near them:

  | Setting and view | Before | After |
  | --- | --- | --- |
  | Light, phone, on foot | 477,162 | 483,696 (+1.4%) |
  | Light, phone, 7 m up | 521,705 | 535,005 (+2.5%) |
  | Phone sharp, phone, on foot | 782,690 | 800,044 (+2.2%) |
  | Phone sharp, 1100 px wide, 75 m up | 453,317 | 475,690 (+4.9%) |

  (The sharp settings draw near things twice, once for shadows. The last three rows were measured with six
  properties, before the long building was dropped.) Scaled up: about 100 houses stand within 160 m of a point in the
  residential streets, which would be about 300,000 triangles, so the whole suburb would need full detail kept to
  about 60 m and a middle level where pickets and battens are a picture on a flat panel.

## Driving: Enter gets you into the nearest parked car (14 November 2026)

Ash: "Add a feature where if i press enter when walking i get into the car." Moorooka only for now (its model hands
over its parked cars).

- **Getting in and out** (`townCar` in `app.html`): walking within 8 m of a parked car shows a Get in the car button
  above Up and Down. Enter, or the button, puts you in the nearest one; with none in reach a message says how far the
  nearest is. Enter or Get out again and you step out of the driver's door, on the right. Flying, jumping to a place or
  starting again gets you out too. Enter is left to a focused button (Exit, Jump to, the tools), so those still work
  from the keyboard.
- **Driving:** W or the up arrow (or the left stick forward) goes, S or down brakes and then reverses, A and D or left
  and right steer (less lock the faster you go), Space is the handbrake. About 0 to 60 km/h in 8 seconds, 70 km/h flat
  out, 20 km/h in reverse. The height chip shows the speed.
- **The view** follows from behind and above, swinging round after the car. The right stick or a drag looks round it,
  and the view settles back once you drive on. It moves in closer where a building is behind the car.
- **What the car does:** follows the ground and tips with the slope; stops with a bump at buildings (their surveyed
  outlines), deep water and the edge of the model; stays where you leave it until the page is reloaded. It goes
  straight through fences, trees, other cars and people, and has no sound.
- **In the model** (`moorooka-model.js`, `?v=22`; ai-forge `claude/moorooka-drive` at `78a2231`): `nearestCar(x, z, reach)`,
  `driveCar(x0, z0, x, y, z, heading, pitch, roll)` (the car is known by where it was first parked; up to twelve can be
  driven off in one visit) and `solidAt(x, z)`.

## Sound, the mega boost, a plane, and keys shown on the buttons (14 November 2026)

Ash: "Nice needs sounds, shift for mega boost, also add a plane near 6 beaudesert rd that i can get in", and "place
the hotkeys on desktop at the bottom right of things desktop only. Like n for street names". All in `app.html`; the
model is unchanged (`?v=22`).

- **Sound** (`townSound`): made on the spot with Web Audio, no files. An engine that rises through the gears, wind and
  road noise with speed, tyres under the handbrake, a thud for a bump or a landing, a door getting in and out; the
  plane's engine has a propeller's beat. It starts with the key or tap that gets you in (browsers need that), stops
  when you get out, and pauses with the tab. On an iPhone the ring switch has to be on to hear it.
- **Mega boost:** hold Shift (or the yellow Boost button) with the power on. The car goes to about 210 km/h, the plane
  to about 540 km/h. The car moves a metre at a time inside each frame, so it cannot skip through a wall at that speed.
- **The plane** (`townPlaneParts`, `MOO_PLANE`): a small high-winged plane, white with a blue stripe, on the grass of
  Stimpson Park across Beaudesert Road from number 6 (38 m from where Moorooka starts), nose to the road junction. It
  is the app's own mesh stood in the model (`addParts`), with its propeller apart so it can turn. Jump to has it under
  "Things to drive and fly". Within 11 m, Get in the plane (or Enter).
  - W and S (or the left stick forward and back) are the power, A and D (or sideways) turn it: on the ground it steers,
    in the air it banks. Space (or Up) lifts the nose, C (or Down) lowers it.
  - It leaves the ground at about 95 km/h with the nose up (or at about 120 km/h by itself), cruises at up to 220 km/h,
    and sinks as it slows, which is how it comes down. It lands wherever it meets the ground, however it arrives, and
    climbs over a building rather than into one (it does not know how tall each is: it clears 12 m).
  - You can only get out on the ground, stopped. Left in the air (you flew the camera off, or jumped somewhere), it goes
    back to the park. It goes back there on a reload too.
- **Keys on the buttons, desktop only:** each button with a key has it as a small keycap at its bottom right corner
  (`data-key`, shown under `(hover: hover) and (pointer: fine)`): Esc on Exit explore, F on Walk and Fly, N on street
  names, J on Jump to, Enter on Get in and Get out, Shift on Boost, Space and C on Up and Down where they show.

## The car: 100 km/h, a fifth more acceleration, and a boost that runs on a charge (14 November 2026)

Ash: "Make the car top speed 100, boost shows an icon around the car with boost charge amount. Average acceleration
20% more". All in `townCar` in `app.html`.

- **Top speed** 100 km/h (it was 70). **Acceleration** up by a fifth (5.04 m/s2 off the line, from 4.2; the boost's from
  17 to 20.4): averaged from a standstill to nine tenths of top speed that is 1.97 m/s2 against 1.64. 0 to 60 km/h now
  takes 5 seconds (it was 9, most of that from the higher top speed).
- **The boost has a charge:** about four seconds' worth, back in ten. From 100 km/h a full charge takes the car to about
  180 km/h, and it eases back to 100 when the boost stops. Run right out, it waits until a fifth is back.
- **The ring:** 24 pieces on the ground round the car, lit as far round as there is charge left (the last quarter
  orange), over a faint full circle. It shows while the boost is on and until the charge is full again. The Boost
  button fills and empties with it.
- The plane's boost is as it was: no charge, no ring.

## Two planes, their keys on screen, and the arrows work the nose (14 November 2026)

Ash: "with the plane show plane controls when in it, add a 2nd plane near the moorooka shops. I want up and down arrows
to adjust my pitch so that if i press down my plane shifts upwards and vica versa."

- **Two planes** (`MOO_PLANES` in `app.html`, each with where it lives and its line in Jump to). The first is still in
  Stimpson Park. The second stands in the car park out the front of Moorooka Central (132-146 Beaudesert Road), across
  the road from the post office, nose up Beaudesert Road at 206 degrees: from there the next 140 m are clear of
  buildings to 15 m wide (checked against `solidAt`), so holding W takes it over the footpath, onto the road and up to
  flying speed without turning. Each plane stays where you leave it; one left in the air goes back to its own spot.
- **The nose:** in a plane the down arrow lifts the nose and the up arrow lowers it, the way pulling back and pushing
  on a plane's stick does. Let go and it levels out. Space and C still do the same, and so do the Up and Down buttons
  on a phone (renamed Climb and Dive while you are in a plane). The up and down arrows no longer work the plane's
  power: that is W and S (or the left stick). In a car the arrows drive as before.
- **The keys, on screen** (`#bsKeys`, `KEYS` in `townCar`): while you are in a plane or a car, a desktop lists the keys
  that work it bottom left, in place of the walking list, as keycaps with what each does. "?" hides the list and brings
  it back. In a plane a line on top says what to do next: hold W for power, it flies at 95 km/h, fast enough so press
  the down arrow, flying, too slow to stay up. On a phone, where the sticks and buttons are already named, only that
  line shows, under the top bar, and the left stick reads "Power and turn" (or "Drive" in a car).
- Checked in the app at desktop and phone sizes on a software renderer with simulated keys and touches: both planes in
  Jump to; the shops plane reaches 115 km/h in 5 s on W alone without touching anything, leaves the ground with the
  down arrow, noses down with the up arrow, and levels out with neither; the up arrow alone gives no power on the
  ground; the arrows still drive a car. Not tried on a real phone or keyboard.

## Admin mode: Ctrl+Z, and a Save that publishes without Claude (14 November 2026)

Ash: "Crnt z to undo. A save that I can do as an admin so i can update without needing claude."

- **Ctrl+Z** (Cmd+Z on a Mac) undoes the last edit while the edit bar is open, the same as the Undo button, which
  shows the key on a desktop. With the bar shut it does nothing.
- **Save** (`#bsAdminSave`, `send` in `townAdmin`): sends the edits waiting on this device to everyone. It uses the
  GitHub key saved in Admin in Settings (the one Update now, kept views and food edits use) to ask GitHub to run
  `.github/workflows/town-edits.yml`, which pipes them into `tools/town/add_edits.py`, commits `edits.json` and runs
  the quick publish: in everyone's app in about 5 minutes. The tool checks every number and only writes
  `town3d/<town>/edits.json`. Many edits go in lots of 50,000 characters, one request each (GitHub's limit is 65,535).
- **What was sent** stays drawn on that device (`an3d-sent-<place>`) and comes off the count on Save. Once the
  published file holds it, it is dropped; if it still is not published 20 minutes on, it goes back to waiting so it
  can be saved again. Undo does not reach back past a save.
- With no key, Save says where to put one. A refused key or no connection says so and keeps the edits waiting.
  **Copy** is still there to paste to Claude.
- Checked on a local build with the request to GitHub caught, not sent: Ctrl+Z and Cmd+Z, Save with and without a
  key, a refused key, no connection, 1,501 edits in 3 lots, sent edits dropped once published and put back after 25
  minutes unpublished. The workflow itself has not run yet: its first run is Ash's first Save.

## A golden car and plane, a plane that backs up, a handbrake for sliding, quieter engines, a finer boost ring (14 November 2026)

Ash: "The plane needs reverse when on the ground. Sometimes ive been stuck before and unable to fly again. Also add a
golden car. Similar 2x stats. Make the handbrake unrealistic where it only slightly slows the car but drastically
increases turning for burnouts. The engine sounds are slightly too loud. The boost wheel on car could look nicer", and
of the second plane "a golden stripe and extra fast and mobile". All in `townCar`, `townPlaneParts` and `townSound`.

- **The plane backs up:** on the ground S brakes it and then reverses it, to 22 km/h, steering as it goes. A plane
  nosed into a wall or the edge of the model can get out and fly again.
- **The golden plane** is the one at the shops (`gold: true` in `MOO_PLANES`): a gold stripe, twice the push, twice as
  quick to roll and pitch, turns 1.6 times as tightly, and tops out 1.6 times higher (about 360 km/h, 860 on boost).
- **The golden car** (`MOO_GOLD_CAR`, drawn by the app: `townPlaneParts(colour, true)`) stands in Stimpson Park beside
  the first plane, and is in Jump to. Twice the top speed (200 km/h) and acceleration; its boost reaches about 310.
- **The handbrake** (Space) now takes off only 8 km/h a second. While it is held the car swings round at about 155
  degrees a second and keeps travelling the way it was going, coming round to where it points slowly; let go and it
  grips again. Tyres squeal for as long as it is sideways.
- **Engines** are about two fifths quieter, wind a fifth.
- **The boost ring** is 48 fine slanted ticks between two hairlines, red-orange where it is nearly out through gold
  to pale where it is full, and it beats while the boost is on.

## Planes and cars in Inverloch and Logan; the golden ones a fifth better; no boost on the standard plane (14 November 2026)

Ash: "Merge the car and the plane into inverloch and logan. Add 1 plane near the players spawn point and another
random plane", then "dial down the golden car and plane. Only 20% better than a standard one. Remove boost from the
standard plane", and of Logan's corner note "remove the bottom right disclaimer".

- `TOWN_RIDES` in `app.html` says what each town has. `townCar` now runs in any model with `addParts`; where a model
  has no `solidAt` nothing is solid (planes and cars pass through buildings in Inverloch and Logan), and where it has
  no parked cars to hand over, the app draws a red car and the golden car itself (`townPlaneParts(colour, true)`).
- **Inverloch:** a plane, a red car and the golden car on the lawn by The Hub, off A'Beckett Street. **Logan:** the
  same on the lawn out the front of the council, where you start. All are in Jump to. Get in shows when walking.
- **The golden plane** in those two stands on open ground from the town's `roam` list (parks, ovals, a point), a
  different one each visit, skipping any under water. It is not in Jump to.
- **Logan's model** gained `addParts` (ai-forge branch `claude/logan-drive`, on top of `claude/logan-no-704-pin`);
  `logan-model.js` is rebuilt from it (`?v=30`), the data files unchanged.
- **Golden car and plane:** now a fifth better than the standard ones (`GOLD = 1.2`): top speed, push, turn and boost.
- **The standard plane has no boost:** Shift does nothing in it, and its Boost button and key row are not shown. The
  golden plane keeps its boost.
- Logan's standing note in the bottom right corner is gone (its flood list is not public, and carries its own notice).
- Jump to stands you in front of a car's nose, so the car you asked for is the nearest.

## Cars and planes: numbers Ash can change in Admin (14 November 2026)

Ash: "Allow me to edit all these sorts of settings when in as an admin. Add this into the admin of the news app."
Settings > Admin > Cars and planes (shown when the name in Settings is Ash or Ashley) lists `RIDE_DEF` from
`app.html`: car top speed, acceleration and boost top speed, how long the boost lasts and takes to refill, the
handbrake's spin and how much it slows, the plane's top speed, boost top speed, acceleration and take-off speed, how
much better the golden ones are, whether the standard plane has a boost, and engine volume. Each has a least and a
most. They are kept on that device (`an3d-rides`, shared by every town) and read when a model opens (`rideSettings`
in `townCar`). "Put them all back" clears them. They are not sent to anyone else.

## A helicopter, a bus, and one imagined building from the neighbourhood plan (15 November 2026)

Ash: "Add a helicopter, able to get into and drive buses. Pick a spot on the magic mile to imagine one of the
apartments that is proposed", and earlier "a btn that changes the model between standard vs the councils proposed
changes for Moorooka ... If its a building that does not exist yet make that clear ... just for one building".

- **Helicopter** (`heli: true` in a town's planes; `townPlaneParts(colour, "heli")`): one in each town, by the plane.
  Its rotor spins up, then the down arrow (or Space, or Up on a phone) lifts it straight off; the up arrow (or C)
  brings it down, and it sets down on open ground. W and S fly forward (to 180 km/h) and back, A and D turn it on the
  spot. No boost. You can only get out once it has landed.
- **Bus** (`bus: true` in a town's cars; `townPlaneParts(colour, "bus")`): one in each town, drawn by the app, 11 m
  long. It drives like a car at seven tenths the speed and push, with a long wheelbase, a wide outline against
  buildings and the view from further back. The buses the Moorooka model runs along its streets are not these: they
  cannot be got into yet.
- The Plan view that was here (one imagined building on the Magic Mile) was taken out on 15 November 2026: Ash, "Remove the
  plan feature. Delete related code. Not wanted."

## Logan: the plane on the street, the golden car in the back car park (15 November 2026)

Ash: "Move the golden car to the back Logan carpark. Move the plane onto the street outside Logan city council."
The plane now stands in the near lane of the street out the front of the council, the golden car in an aisle of the
car park behind it, the helicopter on the grass across the street and the bus in an aisle of the front car park. All
four checked in pictures from above. (A picture from above at height h covers about 0.7 h metres across: earlier
placements had assumed more.)

## Any car can be driven in Inverloch and Logan; cars at Inverloch's kerbs; cars lean with the ground (15 November 2026)

Ash: "Make it so I can drive any car in Inverloch or Logan. Reuse the same config that is used in moorooka. Inverloch
needs some random cars on streets. The cars aren't following terrain very well. Make sure all cars including the
random ones respect the terrain."

- **Both models now hand their cars over** the way Moorooka's does (`nearestCar`, `driveCar`), so the app's one
  `townCar` drives them with the same numbers and keys: walk up to any car, Enter. Up to twelve can be driven off.
  - Inverloch (ai-forge `claude/drive-any-car`, `inverloch-model.js?v=23`): every standing car, and every car driving
    the streets (it stops driving itself). It also answers `solidAt`, so cars and planes now stop at buildings.
  - Logan (ai-forge `claude/logan-drive`, `logan-model.js?v=45`): every car and bus drawn near you, at the kerbs
    across the city, in the council precinct and in the Browns Plains block. A bus drives as the app's bus does.
    Logan still has no `solidAt`: things pass through its buildings.
- The app's own red car is no longer drawn in those two towns (the golden car and the bus stay).
- **Inverloch's streets:** cars now stand at the kerb along every street, 28 to 98 m apart, on either side, facing
  the way that side runs, about 1,000 than the surveyed ones in the town centre. Moving cars went from 54 to 82.
- **Leaning with the ground:** a car's height is now the mean of the ground under its four wheels, and it tips nose
  to tail and side to side with the slope. Inverloch: standing and moving cars. Logan: every car and bus it draws.
  Moorooka's model was not changed in this.

## Inverloch's helicopter is behind 11 Norman Road (15 November 2026)

(It moved on 26 December 2026: it's on the grass behind The Hub now. See "Animals to be, and animals about", the last part.)

Ash: "Move the helicopter to behind 11 Norman Rd." It stands on the grass behind the house, on the side away from
the street, checked in a picture from above. Jump to has it.

## Settings: three links to the suburbs (15 November 2026)

Ash: "In settings the player should be able to set their environment as one of the three suburbs. Don't overengineer
this - just a hyperlink to the suburb." Settings has a "Your suburb" group with a link each to Moorooka, Inverloch
and Logan (the edition's own page, which holds its news and its 3D map).

## The dashed line across the road where two ground tiles meet (15 November 2026)

Ash sent a picture of a dashed green line straight across Beaudesert Road: "I believe these are the lag break
points." It is the edge between two of the sharper ground tiles. The ground's shader read each tile inside an "if",
and at the pixels where two tiles meet the graphics card could not tell how fast the picture was changing, picked
the tile's smallest copy and drew its average colour (green) in little 2 by 2 blocks: a dashed line. The tiles are
now read with the gradients of the ground's own coordinates, taken outside the "if" (`textureGrad`, in ai-forge
`town3d/terrain.ts`). Moorooka (`?v=23`) and Inverloch (`?v=16`) are rebuilt with it. The software renderer used
for checking does not load the sharper tiles, so the line could not be reproduced or seen gone here: the build was
checked to draw the ground as before with no shader errors, and the fix rests on the cause.

## Other players in Logan (15 November 2026)

Ash: "Build for everyone but instead of news name let's add a new settings btn where user can type their player
name. Add to Logan. Consider lag implications. There is no need for amazing speed between players yet an individual
load time should not be excessive and should not be jittery."

- Everyone with Logan's Explore open sees the others: a figure where each walks, or the car, bus, plane or helicopter
  they are in, with their player name over it (`townPeers` in `app.html`; `TOWN_TOGETHER` lists the towns it is on).
- **No account, no server of ours.** Browsers talk straight to each other, and find one another through public Nostr
  relays, using Trystero 0.21.8 (MIT), bundled to `town3d/vendor/trystero-nostr.js` (20 KB) so nothing comes from a
  CDN. One room a town. Because the link is direct, a technical person could read another player's IP address.
- **Load time:** nothing is fetched or connected until the model has been open 2.5 s.
- **Not jittery:** each player sends seven small numbers 5 times a second while moving and once every 3 s when
  still. What arrives is drawn a fifth of a second behind, gliding from where they were last drawn to the newest
  place, so uneven arrival does not show. A jump of more than 60 m is not glided. At most 12 others are drawn, and
  one not heard from for 12 s is taken away.
- Someone flying the camera (not walking, not in anything) is not shown.
- **Settings > Exploring with others:** Player name (16 characters; "Player" and three digits if left empty) and
  "Show me to other players", which when off stops the device joining at all. (Gone since 23 December 2026: everyone always shows.)
- Known gaps: a vehicle someone else is in is drawn as well as your own copy of it standing where it lives; cars
  others drive off still stand in your copy of the town; there is no chat and players pass through each other.
- Checked with two pages in one browser: through a stand-in for the relay, each sees the other's figure and name, and
  the name follows them; and with the real bundle two pages found each other through the public relays from here.
  Not yet tried between two real devices on different networks.

## Logan: the plane, helicopter and bus where they might be found (15 November 2026)

Ash: "In Logan park the helicopter and plane in places where they might actually be found. Don't generate an airport
or helipad. Just look for places that make sense", and "Move the bus to somewhere a bus would be aswell."

- **Bus:** in the kerb lane at the bus stop on the street out the front of the council, beside its shelter.
- **Helicopter:** on open grass in Civic Centre Park by Logan Central Police Station, as a police or rescue
  helicopter would set down.
- **Plane:** on the sports fields in Civic Centre Park behind the council. Logan's model has no airfield to put it
  at, so this is the nearest long open ground a light plane could use, with room to take off.
- Nothing was built for them. All three checked in pictures from above. Jump to has each.

## Other players in every town (15 November 2026)

Ash: "Copy the multiplayer to moorooka and Inverloch." `TOWN_TOGETHER` now lists all three towns, each its own room.
Checked with two pages through the stand-in relay in Moorooka and in Inverloch: each sees the other's figure and name.

## Logan's zebra crossings turned the right way (15 November 2026)

Ash: "Fix the zebra crossings in Logan. They are often drawn 90 degrees off." The council precinct's five striped
crossings were drawn as a few long bars running along the walk. Each is now a row of short bars across the walk,
running with the traffic, one every 1.1 m from kerb to kerb. Fixed in the generator (`scripts/logan/precinct.py` in
ai-forge) and applied to `town3d/logan/map.json` directly (the 21 old bars replaced by 54), since the full data
build needs the fetched source files. Checked in a picture from above one crossing.

## Things to do to other players: wave, dance and more (15 November 2026)

Ash: "I want to be able to interact with other players like wave or dance or lots of fun things, no shooting no
violence." `TOWN_EMOTES` in `app.html`: Wave, Dance, Jump, Cheer, Spin, Bow and Heart.

- While someone else is in the town and you are walking, an **Emote** button sits on the right edge (E on a
  desktop). It opens the seven; on a desktop the keys 1 to 7 do them straight off. One every 1.2 seconds at most.
- Others see your figure do it for 2 to 4.5 seconds (its arms are parts of their own, hung from the shoulders, so
  they can be raised), with the emote's sign beside your name. You get a short line saying what you did, since you
  cannot see yourself.
- It is sent as one word on its own channel ("emote") and only words in the list are acted on.
- Checked on a local build: the button and its list, the sign beside the name on the other player's screen, and the
  figure with both arms up (Cheer), one arm up (Wave) and arms out in front (Heart) in pictures. Dance, Jump, Spin
  and Bow were not caught in a picture.

## Settings in Explore, quicker opening and the shared GitHub key (15 November 2026)

- **Settings button** (right edge, above Emote; towns with other players only). It opens a small panel with: your player name,
  the colour of your top (sent to others with the name as `[name, colourIndex]`; older copies that send a plain string still
  work), a switch to hide from other players (you then send the kind `none` and still see everyone else), your height above
  the ground, and Exit explore. While Settings is on screen the Exit explore button and the height chip top left are hidden
  (`body.bsme`); the chip comes back as the speed readout while you drive. Esc still exits. Typing in the name box does not
  move you.
- **Handbrake button** (touch screens only): above the Look stick while you drive a car or bus. Hold it for the same slide as
  Space. Boost moves up a row to make room.
- **Loading screen**: after 5 seconds its small line changes to "Good things take time".
- **Quicker opening**: when the page opens straight into a town, three.js, the model script and the model's first data files
  (`pre:` in `TOWNS`) are asked for at once with preload hints, instead of one after the other. Files a model reads as data
  (`height.png`, and everything in Logan, which loads from a worker) are hinted as `fetch`; pictures as `image`. The loading
  screen also lifts a little sooner once the picture is steady. Not done: holding back far-away objects until you get near.
- **One GitHub key for every edition**: `brief.ghToken` is now kept once per device (`an-shared:brief.ghToken`) instead of
  once per edition, so the key saved in one suburb's app works in the others. A key saved before this is still found.
  Locking admin in one edition clears the key for all of them. Everything else in `store` is still per edition.

## Construction workers, traffic, Share and the top bar (15 November 2026)

- **Top bar** (towns with other players, `body.bsme`): a gear top left opens Settings, Walk and Fly sit beside it, Jump to is
  top right and the tools pill under it. The height (speed while driving) shows under the gear only while driving; on foot it
  is in Settings. Settings has a header with a close button, player name, top colour (8 across), Play as, a switch for whether
  others see you, the height, and Exit explore. It closes with the ×, the gear, Esc or a tap anywhere else.
- **Leaving asks first**: Exit explore (and Esc) opens "Leave Explore?" with Leave and Stay (`bsExitAsk`, in the town's ask
  box). Esc again, or Stay, closes it. Esc first closes the share menu, Settings or an open list.
- **Share**: the tap copies the explore link (`…/<town>/explore/`) straight away, and a menu under the button offers the
  phone's share sheet (where there is one), a text, an email, WhatsApp and Facebook.
- **Construction worker** (Settings > Play as; `localStorage["an-player-role"] = "builder"`, every town): you are drawn in
  hi-vis and a hard hat (`townPlaneParts(_, "builder")`) and seen from about 5 m behind (`townMe`), and the pencil appears.
  Other players see the hard hat too (pose kind `builder`; older copies show a plain walker).
  - Someone who is not Ash gets Path, Grass, Road and Delete, but **Send** instead of Save and no Copy. Send posts the edits
    to the public ntfy.sh topic `awesome-news-town-plans-r8k3` (`{k:"plan", id, i, n, town, by, v, paint, gone}`, about
    3,300 characters a message, long strokes cut into pieces). They stay drawn on the sender's device for two weeks
    (`an3d-asked-<place>`) or until published. Nothing they send changes the model.
  - The hourly chat job (`.github/workflows/chat.yml`) runs `tools/plans.py`, which keeps them for 60 days in
    `chat/plans.json` on the `chat` branch (ntfy only holds 12 hours).
  - **Ash** (name Ash or Ashley) gets a toast when a town opens with suggestions waiting, and a **Suggestions (n)** button
    in the pencil bar: each one shows who sent it, when and how many changes, with Show (takes you there and draws it, on
    this device only), Add to mine (into your own edits, to change and Save as usual) and Dismiss
    (`an3d-plans-done`, this device).
  - Anyone can post to a public topic, so treat suggestions as untrusted: names are cleaned and shown as text, edits pass
    the same `tidy()` checks as published ones, and nothing goes live unless Ash saves it.
- **Traffic** (`townTraffic`, every town): 16 everyday sedans (`townPlaneParts(colour, "sedan")`) drive the streets
  (class 4 and below, from `townStreetData`) within 800 m of where you start (`T.spawn`), most within 300 m, at 30 to 50 km/h,
  keeping left by a quarter of the street's width (Moorooka and Inverloch know widths; Logan uses 1.9 m). At each corner a car
  may turn into a street that meets it, and turns round at a dead end; one that wanders past 800 m is put back near the start.
  They stop for you when you stand or drive in front. Not drivable, and they can pass through each other and parked cars.
- **Handbrake button** is above the Look stick on touch screens while driving a car (Boost moves up a row).

## Moorooka's rides moved, golden ones for Ash only (15 November 2026)

- Moorooka's rides now stand where they would really be, with nothing made up: the plane on the big lawn in **Alexander
  Park**, the golden plane on the open grass in the park beside **Ipswich Road at Aubigny Street, Annerley**, the helicopter on
  the field **off School Road** near Nathan Terrace, the bus at the **bus stop on Beaudesert Road** just up from number 6 (at
  the kerb, heading south), and the golden car **backed into the driveway at 6 Beaudesert Road**.
- The golden car and golden plane are left out of Jump to, and Ctrl+F9 does nothing, unless the name in Settings is Ash or
  Ashley. They are still there to find and drive for everyone.
- **Place names stay clear of the buttons** (15 November 2026): Moorooka's and Inverloch's models have no
  `setLabelObstacles`, so `townModelFrame` fades out any name whose top is in the top 112 px (or, on a touch screen, over the
  sticks) about 6 times a second, using opacity so the model's own show and hide is left alone. Logan's clearance is now taken
  again whenever the view changes size (it was taken while the view was still 0 px).

## Pencil for construction workers only, time and "Make it an app" in Settings, golden car settings (15 November 2026)

- The pencil (map editing) shows only while you play as **Construction worker**, Ash included. Ash as a construction worker
  edits and **Saves for everyone** and sees Suggestions; as an Explorer he has no pencil (the suggestions toast tells him to
  switch). Anyone else as a construction worker can only Send to the town planner. None of the admin wording shows to them.
- **Walk and Fly** are back in the middle of the top bar (gear left, Jump to right).
- **Time of day** moved from the tools pill into Settings (a slider that drives the old `#bsFlyTime`, which stays hidden).
- **Make it an app** in Settings: steps for iPhone (Safari: Share, Add to Home Screen), Android (Chrome: menu, Add to Home
  screen or Install app) or desktop, with a button to the 3D model's own page when you are not on it, or an Install button
  where Chrome offers one (`beforeinstallprompt`, caught on the explore pages only). Each `/<suburb>/explore/` page now has its
  own `manifest.webmanifest` ("<Suburb> 3D", 192 and 512 px icons made from `local/<slug>/explore-icon.png`) and home-screen
  title, so the app opens straight into the 3D model.
- **Golden car settings** (Settings > Admin > Cars and planes, for Ash): its own handbrake spin (usually 240 degrees a second,
  a normal car 155), handbrake drag (5 km/h a second), boost length (5 s) and boost refill (5 s, a normal car 10).

## Joystick fix, Norman Rd helicopter, an animal, zoom to land, players' edits for 3 hours (15 November 2026)

- **No text selection in Explore**: on an iPhone a held finger could select a button's words ("Get out"), bring up the Copy /
  Look Up bar and take the touch off the stick, so the car stopped or the walk stalled. Everything in `.bs-fly` is now
  `user-select: none` and `-webkit-touch-callout: none` (typing boxes excepted).
- **Up and Down** are gone while on foot (touch screens).
- **Exit explore** is gone from Settings; Esc (or the browser's back) still leaves, asking first.
- **Flat pads count as ground**: 11 Norman Road's lot sits on a pad (`m.addPad`) about a metre above the model's ground. Its
  outline and top go in `T.pads`, and the town's `ground()` uses the pad there, so the helicopter behind it (and you, and
  anything else) stands on the lawn instead of sinking into it.
- **The helicopter** says nothing once it is in the air (only "Hold Up to lift off" and the like on the ground).
- **An Australian animal** (`townCritter`, Inverloch): a kangaroo, emu or wombat, a different one each visit, pottering about
  beside the Norman Road helicopter (`townPlaneParts(_, "roo" | "emu" | "wombat")`).
- **Flying into the ground lands you on foot**: zooming in (pinch or scroll) once you can get no closer, or holding Down (or C)
  at the lowest flying height for 0.6 s, switches to Walk where you are looking.
- **Players' edits show for 3 hours**: what a construction worker Sends is drawn for everyone for 3 hours (the app reads the
  topic's last 3 hours on opening and every 5 minutes, at most 600 strokes), and the sender's own copy for 3 hours too. The log
  (`chat/plans.json`, 60 days) and Ash's Suggestions are unchanged; Dismiss also hides one from Ash's own view.
- Construction worker wording: "Help us build and shape this model! Your edits are sent to the town planner who can
  permanently update this model." Explorers are told to pick Construction worker to get the pencil.

## Smarter traffic, people off Inverloch's roads (15 November 2026)

- **Traffic** now mostly carries straight on at a corner (never doubling back unless the street ends), slows into bends and
  corners, follows the car ahead at a distance, waits for one crossing in front (the earlier-listed car goes first, so two never
  wait on each other), and starts again elsewhere if stuck for 10 s. Each car sits on its four wheels like the car you drive
  (`lie()`'s method: the middle of four samples, tipped to the slope, eased), so they no longer sink into the road or float on
  a hill crest or dip.
- **Inverloch's people** (`ai-forge` `inverloch3d/life.ts`, model `inverloch-model.js?v=23`): spots in the street are skipped
  (`roads.clear`, 1.5 m clear of the carriageway; shoppers 2.3 to 3.3 m out from a main street's edge and clear of side streets).

## 6 Beaudesert Road's street, from Ash's photos (15 November 2026)

Ash sent ten photos of the street around number 6 (where Moorooka's Explore starts) and asked to "improve the model near
6 Beaudesert rd for moorooka explore: consider impacts on Load time and lag".

- **What changed** (`townNo6` and `MOO_NO6` in `app.html`):
  - number 6's front as it really is: a pale blue-grey pipe fence with chainwire on a low white plinth, white rendered
    piers, the white gate (a little further north than before, and the path from it moved to match) with a black garden
    arch behind it, a pale grey sliding gate across the driveway, the letterbox pier with a black plate and a gold "6",
    and a solar light on the pier by number 10. Banana plants by the front steps and an air conditioner on the front wall.
    The same fence along the corner lot's Beaudesert Road side;
  - number 10: a weathered white besser block wall with its letterbox, a green gate at the south end, a brick ground
    floor with two cream roller doors under the house, and a green water tank down the side;
  - crepe myrtles on the verge in place of the model's two big generic trees there, and timber bollards along Stimpson
    Park across the road.
- **In the model's data** (`moorooka-model.js`, `?v=24`, patched onto the bundle: ai-forge `scripts/moorooka/neighbours.py`
  not changed yet): number 6 white with pale blue trim, number 10 white, the corner lot cream with maroon trim; the made-up
  picket fences at numbers 6 and 10 and the palings along the corner lot's Beaudesert Road side taken off (the app lays
  the real ones).
- **In `edits.json`** (so Admin can see and undo them like any other map edit): the two generic verge trees taken out, the
  concrete crossovers at number 6's sliding gate and number 10's green gate, and number 6's mowing strip along its fence.
  A stroke has round ends, so each crossover is strips side by side with a stroke across each end, which squares it off.
- **Lag:** everything solid is one piece (vertex colours, and one 1024 x 512 picture for number 10's wall, the number
  plates and number 10's ground floor) and the chainwire is another: two draw calls and 2,880 triangles. Taking off the
  picket fences saved 1,196 triangles in the detailed houses, so a frame at the start point went from 606,913 to 608,785
  triangles (+0.3%). Both pieces are moved out of sight when the view is more than 420 m away or 320 m up.
- **Load:** nothing new to download (the pieces are built from about thirty numbers in `MOO_NO6`, 17 ms on a slow test
  machine, with ground heights looked up once a point and the brick and block patterns repeated rather than drawn brick
  by brick). The `?v=24` means each device fetches the model script once more.
- **Guesses:** where the photos could not settle it: the exact position of the white gate (from photo 9's proportions),
  number 10's green gate being its own (its two cars are parked inside the wall), the doors' positions under number 10,
  and that the corner lot's fence matches number 6's all along Beaudesert Road.

## Number 6's driveway past the gate (15 November 2026)

Ash, with a photo from just inside the sliding gate: "Fix the driveway past the gate". The photo shows one wide exposed
aggregate slab from the gate to the house, widening across the front of the house (a car parks there) and carrying on
past the house along the south fence (another car parks there), with a strip of long grass by a plain chainwire fence.

- **Painted, not built:** number 6's lot now has its ground drawn by the plan, as the neighbours' lots do (`ground:!1` in
  the model's data, `?v=25`), so the slab is painted in `edits.json` like the crossover outside the gate and shows with
  the same concrete. No new geometry, no draw calls, nothing more to download, and cars stand on it at ground height.
  The strokes: the plan's old path from where the gate used to be and the strip by the fence painted back to lawn, then
  a 1 m stroke along each edge of the slab (square edges) and 1.8 m strokes filling the middle.
- **Taken out of the model's data:** the two tyre strips that were the driveway, the three shrubs that stood on it, and
  the 1.2 m palings down that side (the app lays a galvanised chainwire fence there instead; the backyard's palings stay).
- The slab and the striped lawn it replaces show where the plan's ground is drawn (every quality setting, except a
  device reporting under 4 GB or asking to save data), the same as every other driveway in Moorooka.

**Polished (15 November 2026, Ash: "Needs minor polish"):** the slab's edges are 0.6 m strokes and the filling 1.8 m strokes
kept 0.9 m inside the outline (with two rows along the slanting north edge), so the edges are straight, the corners tight and
nothing bulges past them; the front of the slab stops at the foot of the stairs. The path from the white gate to the stairs is
painted in the same concrete, and the model's lighter path ribbon over it is gone (`?v=26`). A small model tree that stood on
the drive in front of the stairs is taken out (`edits.json`). The first round's drive strokes were swapped out, not added to.

## Fly to Walk taken out again, fewer cars, clues for dropped fingers (15 November 2026)

- The automatic switch from Fly to Walk (zooming into the ground, or holding Down at the lowest height) is gone, and zoom is
  back to its old limits (Ash, 15 November 2026: "try removing the thing that goes from fly to walk for now").
- Traffic: 5 cars in Moorooka (its model has cars of its own on Beaudesert Road) and 8 elsewhere, never started within 40 m
  of another, to cut lag and overlap.
- For Ash, the "phone took your finger off" message now also gives the slowest frame in the last 3 seconds, how many other
  fingers were down, and what had just happened (for example the sharper model being swapped in).

## Fly to Walk back; place names clipped, not faded; more clues for dropped fingers (15 November 2026)

- Fly to Walk is back (it wasn't the cause of the dropped fingers): zoom comes down to about 6 m from the ground you look at,
  and squeezing on in there, under 6 m up, puts you on foot; holding Down at the lowest height for 1.2 s does too.
- Place names in Moorooka and Inverloch are kept off the top buttons and the sticks by a fixed `clip-path` on their layer,
  instead of a check that changed each name's opacity and pointer-events a few times a second (now ruled out as a cause of
  the iPhone cancelling fingers).
- For Ash, the "phone took your finger off" message also covers Boost and the Handbrake, and lists what on the controls or the
  page's classes changed in the 1.5 s before (a `MutationObserver` on `#bsFly` and `body`).
- **Traffic cut to three cars**, on main roads only (classes 0 to 2, or 3 where a town has few), and a car more than 450 m
  from you is hidden and does no work until you come back (Ash, 15 November 2026: "less cars. They cause lag and often look silly").
- Speed: a profile of Moorooka while walking (headless) put the page's own scripts under 2% of the time; nearly all of it is
  drawing. Each object the app adds (cars, planes, the helicopter, the bus, players, the animal) is its own mesh with a
  `MeshStandardMaterial` that casts a shadow (`modelScene.addParts`), so the next real gain is in the model: cheaper materials
  and no shadows for small added objects, or merging them.
## Inverloch Rotary clock photo pass

[Explore #400](https://github.com/Ashley-Pettit/3dModels/pull/400) brought the Rotary clock refinement from [beta v48](https://github.com/Ashley-Pettit/3dModels/pull/389) to production.

The Explore clock in `app.html` uses separate front gold and rear navy cogs, a smaller ketch
silhouette, and tapered hands with counterweights. The two dated or historical reference views
support these proportions. The dimensions are visual estimates. The scene uses authored meshes and
dial artwork.

Reference photos are [Inverloch by Dalysporter, 17 December 2013, CC BY-SA 3.0](https://commons.wikimedia.org/wiki/File:Inverloch_Victoria.jpg)
and [the Inverloch Rotary clocktower, supplied by Travel Victoria, capture date unknown](https://www.travelvictoria.com.au/images/inverloch/photos/inverloch-004.jpg),
under [Travel Victoria's CC BY 4.0 photo terms](https://www.travelvictoria.com.au/about/photos/).

## Inverloch put back together: the town centre and the drivable cars in one model (15 November 2026)

Ash: "When we introduced multiplayer or cars into Inverloch explore we've lost tonnes of great work in design. I want
you to try to combine the models or start from scratch. Focus on the Inverloch city. I should be able to see the
Inverloch bakery, shops, war memorial, clock, library etc. Make it higher res but always consider open time and lag."

**What had gone wrong.** `inverloch-model.js` versions 15 to 17 were built from the `town3d` copy of Inverloch on
ai-forge `claude/drive-any-car`. That copy split off on 11 November, before `clearPolygons`, `detailLatLon`, `onGround`
parts, the sharp ground patches, shaped cars and the street detail were written. So the model ignored the app's request
to keep the town block clear and drew plain grey buildings and its own road over the bakery, the shops, the memorial,
the plaza and the library. Nothing in `app.html` had been lost.

**The model (`?v=18`, ai-forge `claude/inverloch-combined`, pull request 15 there).** The full Inverloch source, with
what the other copy had added brought onto it: `nearestCar`, `driveCar`, `solidAt`, kerbside cars on every street, cars
leaning with the ground, people off the streets, the no-shadow power poles. New: `addCars`, so the app can stand its
own cars in the block. **Build Inverloch from that branch only.**

**In `app.html`:**

- **Cars in the town centre can be driven.** The weather town's parked cars (`W.invParked`) are no longer carried
  across as one fixed shape: the model stands its own shaped cars in the same bays (`addCars`), so Enter gets you into
  any of them. `townModelPair` replays `addCars` when the sharper model takes over. The block's buildings are solid to
  a car or plane (`T.solid`).
- **Shop windows and doors** (`W.invShopWin`): one 2048 by 768 picture of eight displays (bakery, café, clothes, real
  estate, chemist, surf and gifts, supermarket, newsagent), the library's bookshelves, the Hub's foyer and four doors,
  cut up across all 82 shopfronts and the Hub's glass in one mesh: one picture, one draw. Lit from inside at night.
- **Roofs from the air:** each building its own sheeting colour, with air conditioners and skylights on shop roofs.
- **Jump to** gains "The library" and "The shops".
- **The clock is off the road** (Ash, the same day: "the clock shouldn't actually be on the road. There should be two
  lanes one each way. The clock is right next to them. The war memorial is behind the clock further away from the
  road"). The kerb build-out the clock stands on ran 2.2 m past the edge of the traffic lane; it now stops at the lane
  edge (`TOWN_PLAZA` pieces, `townOnPlaza`), and the clock is 0.8 m further back (`TOWN_CLOCK`), 7.8 m from the middle
  of the street. Both lanes are clear. The memorial is 10 m behind the clock.
- **Not done:** Ash also said the library is too close to the road. It is on its surveyed outline (its front 29 m from
  the middle of A'Beckett Street, 19 m back from the kerb) and has been left there, pending his say-so.

**Cost.** The block carried across is 69,000 corners, down from 141,000 (its 97 cars are now instances of three
shapes). One more texture (2048 by 768) and one more draw. Opening measured the same as before on the test machine.

**Checked** in the built Coastline News with a software renderer, desktop and phone sizes: the clock, bakery, memorial,
library and shops by day, the bakery at night, the town from the air, getting into a parked car by the clock and
driving it, other players starting, and the ordinary weather view. Not checked on a real phone.
- **Explore parts on or off** (Settings > Admin, for Ash): moving traffic, the Norman Road animal, the rides, map editing,
  other players (and the Settings gear), the construction worker view, 6 Beaudesert Road's street detail, street names and
  place names can each be switched off on the device (`localStorage["an3d-off"]`), read when a town opens. They are there to
  find which part makes an iPhone let go of the stick.
- **The app's own traffic is off** (`townTraffic`, `N = 0`; Ash, 15 November 2026: "Reduce traffic through the apps, they are
  a bit dumb and run into each other"). Nothing is loaded for it. The models' own moving cars carry on. Set `N` above 0 to
  bring the app's cars back.

## Calmer streets, and Explore's own settings (15 November 2026)

- **No moving traffic in Moorooka or Inverloch** (Ash: "the cars are a bit dumb ... less is okay"). Both bundles are
  patched: `moorooka-model.js?v=93` no longer calls `addTraffic` (parked cars and trains stay), and
  `inverloch-model.js?v=23` makes its traffic with 0 cars (`s=0` in `addTraffic`; parked cars stay). When either model
  is rebuilt from ai-forge, make the same change in the source (Moorooka `addTraffic` in the life class; Inverloch's
  car count `Math.min(82, ...)`), or the moving cars come back.
- **No people on Moorooka's roads** (Ash: "no people on roads"): the walkers' skip test also checks the road index
  (`p.index.near`), and a walker is not drawn while within half a road's width (plus 0.6 m) of any street's centre
  line, so they no longer show on a carriageway where a footpath meets a junction. Inverloch's people already keep
  6.4 m clear of roads; Logan's people are fixed in its data.
- **App:** the "phone took your finger off" message and its page watcher are gone (the stick is fixed). Share sits
  just right of the Settings gear. Ash's cars-and-planes numbers and Explore parts moved from the news app's
  Settings into Explore's Settings panel. The Emote button shows whenever you walk, on your own too. The weather
  screen's Explore button opens the same town model as the town's own Explore.

## Ash and Arlo at 6 Beaudesert Road, and the pencil by the Look stick (15 November 2026)

- **Ash** (`townHome6`, `townPlaneParts(_, "ash")`, short curly brown hair; first made as "Pandy"): stands on the front path at 6 Beaudesert Road looking out to
  the street; turns to you within 14 m on foot and waves the first time (again after you've gone 25 m away).
- **Arlo**, an apricot cavoodle (`"arlo"`): potters a few steps at a time on the front lawn, turns to look at you within
  7 m and wags his tail within 9 m.
- Cheap: two small pieces (about 900 triangles), drawn only within 260 m and below 220 m up, and only moved while
  something is happening. Explore parts has a switch for them (`home6`).
- **The map-editing pencil** sits where the handbrake shows in a car (over the Look stick on a phone, bottom right on
  a desktop), and is away while you drive or fly something.

## A few moving cars to get into, and emotes on your own (15 November 2026)

- **Four of the app's own moving cars** again (`townTraffic`, `N = 4`), on the main roads near where you start; the models'
  own moving traffic stays off. Walk out in front of one and it stops (it now looks 15 m ahead for you). **Get in the car**
  takes it over (`P.take`): it leaves the traffic and is yours, like the golden car, for the rest of the visit.
- **Emotes** work with no one else about (they used to do nothing), and as a construction worker you see yourself do
  them (`townEmotePose`, shared with other players' figures). The Emote button shows for Ash, or while another player is
  in town, and sits just under Get in the car, between the sticks (on a computer it's top left beside Settings and Invite, with Chat, since 24 December 2026).

## Seeing the person next to you, and Pandy at 24 Beaudesert Road (15 November 2026)

- **You always join the town's players** (Ash: "I can't see the person I'm next to"). With "Other players can see me"
  off you used to stay out of the room altogether, so you saw no one either. Now you're always in it: hidden, you send
  no name and no place, but you still see everyone else. Flying low (under 60 m) you show to others where your eyes
  are, instead of not at all. Settings says how many other players are in town now. (Since 23 December 2026 no one can hide, on the
  website or in the iPhone app: Ash, "remove, those settings force on". The app's privacy and support pages say so too, `app-ios/pages/`.)
- **Pandy** (`townPlaneParts(_, "pandy")`): long brown hair, a plum top, on the front lawn of 24 Beaudesert Road (lot
  2 RP59613, 1,037 m2; the cadastre has no street numbers, so the lot was matched by its 1,033 m2 listing), 3.5 m in from
  the front boundary, facing the street. Like Ash at number 6, she turns to you and waves when you walk up.

## Players meet through message brokers, Jump to a player, names over heads (15 November 2026)

- **Multiplayer no longer goes phone to phone** (Ash: "Still can't see another player"). The WebRTC links Trystero made
  need both phones to reach each other directly, which mobile data and many routers don't allow, and there was no relay.
  Now `townRelay` sends names, places and emotes through public MQTT brokers over secure websockets
  (`TOWN_BROKERS`: shiftr.io's public broker on port 443, and EMQX's on 8084), to both at once, so it gets through
  any network. Same room shape as before (`makeAction`, `onPeerJoin`, `onPeerLeave`, `leave`); a hello every 4 s, and
  anyone not heard from in 15 s is gone. `vendor/trystero-nostr.js` is no longer loaded.
- **Name labels were upside down**: the label's up vector had `uy` with the wrong sign, so a name sat mirrored about
  the middle of the screen (far above someone below your eyes). Fixed.
- **Jump to lists other players first** (nearest first, with how far): one stands you 6 m in front of them, facing them.
## The possum at 16 Kingwell Street (15 November 2026)

Ash: "add a possum. The possum should be 3x faster than walking. It should travel up objects like light poles and
buildings ... Only add this to moorooka. Add the possum at 16 kingwell street moorooka. You enter into the possum just like
a car but then move around as a possum not a car. Add a teleport to kingwell street near this", "A brushtail possum", and
"Lazy load things as appropriate like the possum".

- **Where:** a common brushtail possum on number 16's front lawn (address point and house outline from the Queensland
  address and building data), looking at the street light out the front. `MOO_POSSUM` in `app.html`, Moorooka only
  (`TOWN_RIDES.moo.possum`). **Jump to > Things to drive and fly > Kingwell Street: the possum** stands you beside it.
- **Being the possum:** walk up to it and **Be the possum** (or Enter), just like getting in a car. W and S run forward
  and back at three times walking pace (33 m/s; Shift or Boost half as fast again), A and D turn, Space (Jump on a phone)
  hops. Run at a street light or a building and it climbs it while you keep pushing; S (Let go) drops off. At the top of a
  light it sits until W is pressed again; on a roof it runs about and drops off the edge. **Hop out** leaves it where it
  is; flying off, jumping somewhere else or wandering 150 m away sends it home.
- **Street lights:** the model has none, so the app stands five (grey steel, 8.2 m, arm over the road) on the even side of
  Kingwell Street, about 40 m apart and clear of buildings. Cars and planes bump into them too.
- **Roofs:** each building's eave and ridge come from `moorooka/town.json` (already cached by the model); a roof rises from
  its eave at the edges towards the ridge. Until they are in, a building counts as 4.5 m tall.
- **Lazy:** nothing is built until you come within 400 m of Kingwell Street; the roofs are fetched once you are within
  80 m of the possum, or when you become it (with a note while they load).
- **Other players** see you as the possum, tail swaying, with your name over it.
- Tested in headless Chrome at 1280 by 800 and at phone size (390 by 844, touch): the climb up the light, sitting on top,
  running across number 16's roof and off its edge, jumping, hopping out, and the Jump to entry.

## The possum handles like a possum, ride with other players, and chat (15 November 2026)

- **Possum** (Ash: "handles a bit too much like a car ... Jump x 2.5 height, speed down by 20%, remove boost and put jump
  there. Get rid of the other jump and let go btn"): the stick now points the way to run, seen from where you're looking;
  it whips round (11 rad/s on the ground) and scampers off, quick to start and stop. Top speed 26.4 m/s (was 33),
  jump 11.1 m/s up (2.5 times the height), Jump on the button where Boost was (over the right stick); no Up/Down
  buttons. Pull back on a wall to let go, or Jump to spring off it.
- **Ride with another player**: walk up to someone driving a car, bus, plane, helicopter or the possum (and not up in
  the air) and the button says "Ride with <name>". You see from behind their vehicle as it goes; they get "<name> has
  got in with you". While riding you don't show as a figure. Get out puts you beside them.
- **Chat**: a Chat button under Emote (T on a keyboard). It opens a box at the top and the keyboard; Send (or Enter)
  shows a white speech bubble over you for 30 s, for everyone in town, and a short line at the bottom for them too.
  Up to 120 characters. Hidden players can't chat.
- The worker view now sets its camera before names and bubbles are placed (they were placed from your eyes, not the
  camera behind you).

## The golden helicopter, the possum holding on to a plane, version in Settings (15 November 2026)

- **Golden helicopter** in every town (Ash: "Random location no go to btn unless name is ash. 40% faster"): gold all
  over, 40% faster forward and up. Each visit it stands somewhere different: one of the town's open spots or the grass
  18 m either side of a plane or helicopter, dry, clear of buildings and away from the golden plane. Only Ash gets it in
  Jump to (at the top). Other players see it gold (`goldheli`), and can ride with whoever flies it.
- **The possum holds on to planes** (Ash: "when a player is in the possum and a player is in the plane that the possum
  can hold onto the plane"): run into or land on another player's plane or helicopter and it grabs on, riding on top
  where it touched; Jump lets go. The pilot is told. Others see the possum up there.
- **Ride with**: tapping the button now takes you to the player it named, even if they've rolled a little out of reach.
- **Version** at the bottom of Explore's Settings, for everyone.
- **Your own chat bubble**: in your own eyes' view (no figure of you to put it over) what you said shows at the top of
  the screen, under the buttons, as "You said", for the same 30 s. In the worker view it stays over your head.

## The same Explore from the news app, and Ash's settings in the map (15 November 2026)

- **The news app's Explore opens the same town model** for everyone, admins too (Ash: "Why when I launch via awesome
  news is the ui different. It should load the exact same thing"). With the passphrase unlocked it used to open the old
  fly-about; it now opens the town model from Moorooka, Moorooka's bowls club and drive, Inverloch's town, beach and drive,
  and Logan. (The old fly-about, with "Use this view for the weather", is still what Brisbane and the motorway open.)
- **Ash's settings live in the map** (Ash: "if my name is ash I should see all the settings in the map rather than in
  awesome news settings"): the news app's Settings no longer has "Exploring with others" (player name and showing you to
  others are in the map's Settings), and the map's Settings has, for Ash, the GitHub key that saves map edits and kept
  views for everyone, under Cars and planes and Explore parts.
- **Brisbane and the motorway drive** open a town model too: Brisbane opens Moorooka, the motorway drive Logan. For
  admins, the map's Settings has "Set the weather's view": it closes the model and opens the weather's own fly-around,
  where "Use this view for the weather" keeps the view.
- **Other towns** in the map's Settings: one button, Choose a town, to the picker at https://prime3d.au/ (Ash, 16 December 2026;
  before that, links to the other two towns' Explore pages).
- **Player name counts as Ash** (Ash: "I think player name is not giving me admin"): `isAsh()` is true when either the
  news app's name or Explore's player name (shared by every town's app) is Ash or Ashley, and `isAdmin()` follows it.
  Each town's app keeps its own news-app name, so on a town's Explore page the player name was the only one set.
- **Other towns open in place** (until 16 December 2026, see Other towns above) (Ash: "When I click to another town I get the url at the top ... I want it to feel like
  an app"): from the home screen app, a link to another town's page opened in a browser view with the address bar. The
  links now close this town's model and open the other one on the same page (the link is still there underneath, for
  a long press or a new tab). Share then gives the town you're in.
- **Car turning** and **Golden car turning** (Ash: "I want to be able to adjust in settings how fast a car turns or
  golden car turns"): in the map's Settings > Cars and planes, as a % of the usual (20 to 400). They multiply how fast
  the car swings round for its speed and steering, apply straight away (`C.reread`), and leave the handbrake spin to its
  own settings.

## Chat in the Emote menu, and a name for new players (15 November 2026)

- **Chat is in the Emote menu** (Ash: "Move chat into emotes"): first, as "💬 Chat", across the top of it. The
  separate Chat button is gone. T on a keyboard still opens it.
- **New players are asked their name** (Ash: "When a player joins ask them their name or they can press skip to
  automatically get one"): the first time someone opens Explore on a device, a box at the top asks "What should other
  players call you?" with Join and Skip. Skip keeps the automatic "Player 123" name. It doesn't ask again
  (`an-player-asked`), and the name can be changed in Settings.

## Always daytime, and Explore parts back on (15 November 2026)

- **Midday unless an admin changes it** (Ash: "Let's make the time stay daytime unless as an admin I change it"):
  Explore opens at 12:00 pm whatever the real time, and Settings' Time of day slider shows only for admins.
- **Explore parts all back on, once, on every device** (`an3d-off-reset-1`). Ash: "Why does it load a different
  moorooka via awesome news". The home screen app keeps its own storage, and there the parts switched off while hunting
  the stick bug were still off: no Settings gear (so the old Exit explore and time buttons showed), no place names, no
  6 Beaudesert Road detail. They can still be switched off again in Settings.

## The stick letting go, again (15 November 2026)

Ash: "09 still has the joystick bug. We need to revert back to 130". 12b2509 (#132) is the same app as 1fd5ce6 (#130):
#132 undid #131 exactly. So the cause is earlier than #130. The best lead: the bug first went away the morning the app's
moving cars were taken out (#114), and the four moving cars came back in #119. They're off again (`townTraffic` N = 0).
Also `isAsh()`, asked every frame, reads the player name from storage at most once a second.

## Back to #130 (15 November 2026)

Ash: "That didn't fix it. Go back to 130". `app.html` is put back to 1fd5ce6 (#130, car turning). This takes out, for
now: Chat in the Emote menu and the name prompt (#133), midday and the Explore parts reset (#134), and the moving cars
off again (#135). The models are as at #130 too.
- **The player name decides** (Ash: "my name is Ben so I shouldn't have admin but I can see go to golden helicopter"):
  when Explore's player name is set, `isAsh()` goes by it alone; the news app's name only counts when no player name
  is set. Read at most once a second. This also lets Ash test the stick as not-Ash by setting his player name to
  anything else.

## The stick letting go: the page could scroll (15 November 2026)

Every version tried (back to #118 with this morning's models) had it, so it isn't a feature added today. What every
version shares: while exploring, the news page behind and the weather sheet the 3D view sits in could still scroll. On an
iPhone (more so in an in-app browser such as Edge, whose toolbars move with scrolling), a drag that the phone takes as
the start of a scroll cancels the touch, and the stick or the look goes back to the middle. While exploring, the page,
the weather sheet and the 3D view are now locked: no scrolling, bouncing or zooming (`body.bsfly` rules).
## Faster on phones (15 November 2026)

Ash: "Game is getting a bit laggy, optimise". The models are drawn every frame (they animate), so what costs is the
phone's graphics work per frame. Measured at the Moorooka start on foot: about 520,000 triangles in 81 draw calls,
of which the app's own extras (people, Arlo, cars, the golden helicopter) are about 3,400 triangles in 4 calls, so they
were not it.

- **No frosted-glass blur over a town model.** Every button, stick, panel and label with `backdrop-filter` made the
  phone blur the moving 3D picture under it again each frame, and there are a dozen of them now (Share, Chat, Emote,
  the pencil were added today). Over a town model they're plain, a little more opaque (`--bs-scrim` .66).
- **A little less resolution on phones**: the models' medium setting (what an iPhone gets) now draws at 1.3 times the
  page size, down from 1.5: about a quarter fewer pixels to fill. Bundles patched (`moorooka-model.js?v=93`,
  `inverloch-model.js?v=23`, `logan-model.js?v=45`); when a model is rebuilt from ai-forge, set `medium.pixelRatio` to
  1.3 in its quality table too.
- **Street names** read the models' own labels from the page (a layout) only while the view is moving.

## Golden ones under "Just for you", suggestions reviewed from Settings, a light amount of traffic (15 November 2026)

- **Just for you** (Ash: "Merge the golden teleports in the just for you"): Jump to opens with a "Just for you" heading (Ash or
  Ashley only) holding the golden car, the golden plane and the golden helicopter, each where it is now (`goldOnes`, `toGold`).
  They are no longer in "Things to drive and fly". The other players in town come under it.
- **No more prompt about suggestions** (Ash: "Stop doing that annoying prompt to merge in changes, show a btn in settings instead
  ... shows me the suggested change then approve or deny"): the toast on opening is gone. Settings has "Suggested map changes
  (just you)" with Review N suggestions. It takes you to each one and draws it (only for Ash), with Approve, Deny and Next in a
  card under the top buttons (`.bs-review`). Approve adds it to your map edits and saves for everyone when the GitHub key is
  saved (the same Save as the pencil's, so any of your own edits waiting go too); Deny drops it. The pencil's Suggestions list
  is still there.
- **Traffic** (Ash: "Add back some of the traffic so there is a light amount of cars around. Careful not to cause lag"): the app's
  moving cars go from 4 to 7 (`townTraffic`, `N`). Each is a few draw calls and one more than 450 m away is not drawn.

## Bohain Street meets Beaudesert Road (15 November 2026)

Ash: "Fix this road" (a blob of asphalt where Bohain Street splits in two to meet Beaudesert Road). In the photograph the two
arms of Bohain Street go round one landscaped island, kerbed on all sides, with a footpath across it and a small kerbed refuge
at the point where the north arm meets Beaudesert Road. The model had most of that island as road. `edits.json` now paints it
back (16 strokes): the island as lawn, inset half a stroke from each kerb and filled along its length, the refuge and the path
as concrete. It shows where the sharper ground is drawn (close up), like every map edit.

## Jump to players, the golden car's 180, boost either way, a red car at number 6, sounds (15 November 2026)

- **Jump to players** (Ash: "Someone joined but I can't jump to them"): a player flying more than 60 m up was sent as nowhere, and
  new players start up in the air. Now they send where they are (still drawn as no one, so copies from before are unchanged) and
  are listed as "Flying, 300 m away"; picking one flies you in beside them. "Just for you" is at the bottom of the list.
- **Boost** (Ash: "If I hit boost without the control forward still go at max forward accel, unless the control stick is in 180
  of a downwards position, in that can boost backwards"): in a car, Boost pushes forward at full whatever the stick does, and
  backwards (as hard, as fast) when the stick is in its lower half.
- **Number 6 and the golden car** (Ash: "Move the golden car to a random position that makes sense every time. Put a red car in
  the 6 Beaudesert driveway instead"): a red car is backed into number 6's drive. The golden car takes the place of one of the
  model's parked cars near one of the town's places, a different one each visit, and that parked car goes (`T.hideCars`, laid
  in with the map edits' take-outs).
- **The golden car's 180** (Ash: "a 180 spin ... that quickly jumps up and heads perfectly in the opposite direction keeping
  momentum"): the gold 180 button over Boost (X on a keyboard). It hops a metre up, swings round half a turn in 0.42 s while
  carrying on the way it was going, and lands facing back, going back at the same speed. Stick left at the press spins it the
  other way.
- **Sounds** (Ash: "Add sounds to the heli and plane and animal"): the helicopter has its own (a low turbine, a whine, the rotor's
  whop-whop four to seven times a second), the plane's propeller buzz and rush of air are louder; the possum patters as it runs,
  scratches as it climbs and squeaks as it jumps; Inverloch's animal thumps (kangaroo), grunts (wombat) or drums (emu) when
  you're within 30 m.

## Midday everywhere, number 6's pool and shed, the possum's Boost and settings (15 November 2026)

- **Midday in every town** (Ash: "Logan was nighttime, keep it daytime unless as an admin it's changed"): the town models now
  get midday every frame (`townModelFrame`) until an admin moves Time of day in Settings (`BS.exTimeSet`), and each town opens
  at midday again. Opening another town from Settings used to keep the weather view's clock, which could be night.
- **Number 6's pool and shed** (Ash, with two photos: "The pool is directly behind the house. The clothes line is no longer
  there. The shed is left of the pool. From the house it's on the back left"): in `townNo6`, square to the house from the
  middle of its back wall. Travertine paving out to a black 1.2 m pool fence; the pool across the yard (8.2 by 3.6 m) with a
  raised spa on the house side at its south end and a furled umbrella; a garden bed of cordylines and gingers behind; the
  shed outside the fence on the north side: blue weatherboards, white trim and corner boards, a grey Colorbond gable, white
  double doors with little panes facing the house, a window on its pool side, on stumps with three blue steps. The model's
  clothes hoist and the garden box by the back wall are taken out of its data (`moorooka-model.js`, `?v=29`).
- **The possum** (Ash: "Add into settings the ability to customise the possum. Slow it down by 25% but add back boost"): top
  speed 71 km/h (was 95), and a Boost button where the handbrake goes (Shift on a keyboard, 60% faster while held). Settings >
  Cars, planes and the possum has its top speed, boost, jump and climbing speed (`RIDE_DEF.possum*`); they apply at once.
- **Settings kept** (Ash: "if I reload the app they are lost"): the numbers are saved as you type, not only when you leave the
  box (closing Settings straight after a change could lose it).
- **Buttons apart** (Ash: "In the golden car move the buttons a tiny bit apart"): Handbrake, Boost and 180 are 62 px apart.
- **Hotkeys** (Ash: "Give them hotkeys for pc"): X for the 180 and Shift for the possum's Boost, shown on the buttons' keycaps
  and in the controls list (the golden car's list has X).

## Inverloch's bus and golden helicopter (15 November 2026)

Ash: "Look through Inverloch for buses or cars placed inappropriately". From above, the parked cars, the traffic, the plane,
the red and golden cars and the helicopter behind 11 Norman Road were all where they should be. Two were not:

- **The bus** straddled A'Beckett Street's centre line out the front of The Hub. It now sits in the lane on The Hub's side
  (2.6 m north).
- **The golden helicopter** could land in A'Beckett Street: one of its random spots was the grass 18 m beside the plane, which
  there is the road. Towns with open spots of their own (Inverloch and Logan) now pick only from those; Moorooka, which has
  none, still uses the grass beside its planes, all in parks.

## Esc, riders, the possum on cars, smoother planes, kept time, tailored app steps, more to build, mouse look (15 November 2026)

- **Esc** (Ash: "ESC should not close the app, it should close the menu the person is in"): Esc closes Settings, Share, Jump to,
  the flood list, emotes, chat, the time, a suggestion being looked at, then the map-editing bar (`exEscMore`). It never leaves
  Explore.
- **Riders** (Ash: "Make it more obvious when a player is riding with you"): while you drive or fly, a yellow card under the top
  buttons says who is riding with you (or holding on), and their names float over what you're in (`.bs-ridecard`, `.bs-ridetag`).
- **The possum on a plane** (Ash: "When flying the plane and the possum is on I can't see the possum"): holding on, the possum now
  says where on top it is ([2, along, side, turn] in the ride message), and the pilot draws it right there, instead of where its
  last word put it (well behind a plane at speed).
- **The possum on cars** (Ash: "let the possum also get ontop of cars"): it holds on to cars and buses other players drive, and runs
  up on to the nearest parked car, the app's own cars and the traffic like a low wall (`findCarTops`).
- **Smoother planes** (Ash: "When flying the plane it's a bit laggy/choppy"): the follow view now rides with the vehicle and only
  eases its place round it (it used to ease after it, so at speed it lagged more on a slow frame and the plane jumped about). Up in
  a plane, Moorooka's model also stops fetching its sharpest ground and building backyards (`window.anFast`, `?v=30`).
- **Kept for next time** (Ash: "When I adjust a setting, make that the default for next time the app opens"): an admin's Time of
  day is kept (`an3d-time`); the other settings already were, and now save as you type.
- **Make it an app, by browser** (Ash: "try to read browser so make it an app is tailored"): steps for Safari, Chrome, Edge and
  Firefox on iPhone; Chrome, Samsung Internet, Firefox, Edge and Opera on Android; Chrome, Edge, Safari, Opera and Firefox on a
  computer; and from inside another app. A line says which it's for.
- **More to build** (Ash: "Add more features to be able to add or remove etc to the construction worker"): Tree, Car and Light
  tools put in a tree, a parked car (facing the way you look) or a street light with a tap. Delete takes them out (yours go; a
  published one is taken back out). They live in `edits.json` beside what is taken out (`gone.addTree`, `addCar`, `addLight`,
  `noAdd`), so Save, Send, Suggestions and `tools/town/add_edits.py` carry them like any edit; older copies of the app ignore them.
- **PC** (Ash: "On pc make the game feel more natural when walking. Mouse able to control viewpoint. Needs a btn to get into
  settings or share or flood"): walking or driving, a click on the view hands the mouse to the view (Esc gives it back); M, P and L
  open Settings, Share and Flood (keycaps on the buttons); on foot the keys walk, Shift runs, with easing and a slight head bob.

## Moorooka's houses: a front door, steps and framed windows (15 November 2026)

Ash: "Can you make the moorooka houses a bit more accurate without causing lag or lots of load time?" Every house the general
builder draws (all but number 6 and its neighbours) was a box with dark window squares the same on every side, and no way in.
Now, in full detail only (near the view; the plain far version is unchanged):

- **The front:** the wall that faces the nearest street (`anRoadNear`, street centre lines sampled every 8 m into 40 m cells,
  once per load) gets a front door with a white frame in the middle window's place, and a little skillion roof over it in the
  roof's colour. A high-set house (on stumps) gets a landing, a flight of timber stairs down towards the street with white
  handrails, and two white posts under its roof; a low-set one, a concrete step.
- **Windows:** every house window has a white frame.
- **Cost** (`frameCost()`, software renderer, same views): on foot in Bohain Street 619,083 to 646,097 triangles (Light) and
  1,849,106 to 1,960,030 (sharpest); 22 m up 450,202 to 472,078 and 1,626,294 to 1,720,992. About 5% more triangles and no
  more draw calls (they go into the same meshes); nothing more to download.
- **In the bundle** (`moorooka-model.js`, `?v=31`), patched: `anRoadNear` and `anFront` before the house builder (`$_`), the front
  edge (`FE`) worked out before its windows, the frame before each house window's glass, `anFront` after the front edge's
  windows, and `$_.road = anRoadNear(town)` at the start of `buildBuildings`. When the model is rebuilt from ai-forge, make the
  same change in `src/features/moorooka3d/buildings.ts` (`addBuilding`, `buildBuildings`).

## Fix: driving and flying had stopped (15 November 2026)

Ash: "Cars aren't working in Logan." Since #150 nothing could be driven or flown in any town: the note added for `window.anFast`
went on the same line as the start of `tick`, so it hid `const dt = ..., k = ..., has = ...` and every frame in a vehicle threw.
The note is on its own line now. Also, the golden car's random parking spot is now picked only from places within 1.2 km of
its usual one (Logan's places run out to Jimboomba).

## On foot by default, trees to climb, solid roofs, the traffic moving again, camera mode (15 November 2026)

- **The traffic, Inverloch's animal and the people at number 6 were standing still** since #128: a note on the same line as
  `T.traffic?.frame(); T.critter?.frame(); T.no6?.frame(); T.home6?.frame();` in `townModelFrame` hid them. They are on their own
  line again. Moorooka has 5 moving cars (Ash: "Add a couple of auto driving cars in moorooka. Not too many"), the others 7.
- **On foot by default** (Ash: "Make walk the default"): every town opens walking at its first place. Moorooka has no Walk or
  Fly switch (Ash: "Move walk/settings in moorooka but not in Logan or Inverloch"), so no Up and Down either ("In moorooka but
  not others remove up down when walking"); F still flies on a keyboard.
- **Trees to climb** (Ash: "Make the trees climbable"): the possum runs up any tree of 3 m or more like a street light and sits
  about four fifths of the way up (`loadTrees`, `treeAt`: town.json's trees in 20 m squares, loaded with the roofs). Nothing new
  is drawn or downloaded.
- **Solid roofs** (Ash: "Can you make the roofs all collision so things hit them?"): in Moorooka, planes and helicopters meet each
  roof at its real height (the possum's `roofAt`, loaded when you get in) instead of 12 m up everywhere; a helicopter can sit on one,
  a plane bounces off. Elsewhere a building still counts as 12 m.
- **Logan's golden car** (Ash: "park the golden car properly, it's inside the road") is in a bay in the car park behind the council.
- **On a computer** (Ash: "make the mouse control the joystick", "hide ... get in the car, instead show as controls", "Make that
  [?] instead go to camera mode (hides all buttons) other than press ? To return", "hide boost and get out as they are already in
  settings"): a click on the view gives the mouse to the view, flying too; Get in and Get out and Boost are not shown (Enter and
  Shift); on foot the controls list says what each key does; ? hides every button (camera mode) and ? or Esc brings them back.
  Emote stays.

## Democracy like the photo, Mayor Jon Raven, and Moorooka's houses without the stairs (15 November 2026)

- **Democracy** (Ash, with a photo: "Make the democracy ball a bit more like this photo"): the ballot boxes are now mostly blue
  and cream with some red and orange (no purple, green or yellow), in neat rows with dark gaps between, on a low base so the ball
  sits on the grass (`logan-model.js`, `?v=38`, patched: the colours and jitter in the ball's builder `M_`).
- **Mayor Jon Raven** (Ash: "Add a person mayor raven near the democracy ball"): a figure in a dark suit beside the ball, on the
  side you look at it from, who turns to you as you walk up, with "Mayor Jon Raven" over him within 80 m (`townMayor`).
- **Moorooka's houses** (Ash: "The stairs in moorooka are often quite silly instead try to make the houses more like the real
  houses without using too much memory or creating lag"): no stairs, landings or posts. A high-set house has no front door up on
  its floor; a low-set one keeps its door, step and small roof. Every house window has a hood in the roof's colour over its white
  frame, as Moorooka's older houses do (`moorooka-model.js`, `?v=32`). On foot in Bohain Street, sharpest setting: 1,849,106
  triangles before any of this, 1,960,030 with the stairs, 1,905,010 now (+3%).

## Ash says hello, the possum (golden possum, walking, planting, roofs, tree tops), more to plant, people off the roads (15 November 2026)

- **Ash at number 6** (Ash: "Make ash at 6 Beaudesert talk to the person"): the first time you walk up, a speech bubble over him
  for 16 seconds: "Welcome to 3D Moorooka! If you like, send me a photo of your house on Facebook and I'll update it to look like
  the real thing. Other players can join you as you explore Moorooka."
- **The possum walks** (Ash: "Decrease how fast the possum turns by 30, make him walk more like a human and less like a car"): it
  turns 30% slower, goes the way the stick points straight away while it turns to face it (`P.mh`), and the view no longer
  swings round behind it (only while it climbs).
- **The golden possum** (Ash: "If the possum goes in the pool at 6 Beaudesert Rd turn him into the golden possum who is faster
  and can jump higher and also can do a 360 in the air"): into number 6's pool and out it comes gold, 40% faster, jumping half as
  high again, and Jump again in the air does a somersault with a little more lift (`POOL6`, `goldPossum`, the possum's parts in
  gold).
- **Roofs** (Ash: "The possum falls through lots of roofs"): the possum's roofs now rise at the pitch the model draws them (each
  roof's rise over the distance from its middle to its nearest wall), not a fixed shallow slope, so it is on the roof, not in it.
- **Tree tops** (Ash: "Make the possum able to be ontop of the green part of the tree"): up the trunk it comes out on top of the
  crown, and can run about up there across the crown's width before it drops off.
- **Planting** (Ash: "more options of things to plant like flowers or small trees or bushes", and for the possum "also plant
  trees or bushes or flowers"): Small tree, Bush and Flowers tools beside Tree for construction workers (`addSmallTree`, `addBush`,
  `addFlower` in `edits.json`; `tools/town/add_edits.py` takes them), and the possum has a Plant button (G) with Flowers, A bush,
  A small tree and A tree, planted just in front of it into your map edits.
- **People off the roads** (Ash: "The people in moorooka are a bit too dumb, always on roads"): Moorooka's walkers keep 1.1 m
  further out from the kerb (3.2 m where a street has no footpath of record), and are not drawn within half a road's width plus
  1.7 m of a street's centre line (was 0.6 m) (`moorooka-model.js`, `?v=33`, patched in the walkers' class `G1` and the skip test).

## The possum handles like a car again (15 November 2026)

Ash: "Make the possum turn another 20% slower", then "Actually make the possum car like again". It runs the way it faces
again (slower while it is still turning round) and the view swings round behind it, as before #156. The turning stays slower:
6.2 rad/s on the ground and 2.2 in the air (it was 11 and 4 before #156, 7.7 and 2.8 in #156).

## Nicer plants, a tight-turning possum that rides on moving cars (15 November 2026)

- **Plants** (Ash: "The flowers planted look real bad"): flowers are now an oval of mulch with leafy clumps and about twenty
  round flower heads on stems; a bush is three lumpy rounded clumps (the old one had its box corners in the wrong order); trees
  and small trees have a trunk under three lumpy rounded crowns, like the model's own trees.
- **The possum's turning circle** (Ash: "With a very tight turning circle though"): it all but stops to swing round (speed times
  the square of how far it still has to turn), then runs, so it turns on the spot.
- **Riding on a moving car** (Ash: "When the possum grips to a car plane or other vehicle, keep him attached if it moves"): standing
  on top of the traffic or one of the app's own cars, it moves and turns with the car (`P.ride`). Other players' cars, planes and
  helicopters it already held on to.

## The possum's Grip (16 November 2026)

Ash: "I put the possum on a car, it stayed gripped but I wanted it to follow the car. Add a thing to the possum called grip so
even if not on the side of the car I can hold onto a car no one is driving yet."

- **Grip** (the button over Jump on a phone, Q on a computer) takes hold of the nearest car within about 2.5 m of the possum:
  a parked car, the app's own cars, a car of the traffic, or another player's car, plane or helicopter. The possum goes on the
  roof where it grabbed and is carried wherever the car goes. Grip again, or Jump, lets go.
- Gripping a car nobody is driving: when another player gets in and drives it off, their car is where the parked one was, so
  the possum grabs on to theirs and goes with them.
- Why it didn't follow before: a car of the traffic stopped for the possum on its own roof (it took the possum for someone in
  the road ahead of it), then after 10 s stopped it was put back somewhere else. The traffic now ignores the possum it carries
  (`T.car.carrying()`).

## Logan: houses no longer sunk in the middle distance (16 November 2026)

Ash: "A lot of the houses in Logan are in the ground ... Lots of houses all over Logan."

The Logan model raises houses out of the ground as they come within draw range (`lgGrow` in the building shader), so they
don't pop in. It started 70% of the way out, so on Low (1 km) every house from 700 m to 1 km stood half or less of its height:
roofs lying on the grass, everywhere you looked from a plane or a hill. The rise now happens only in the last 6% of the range
(`smoothstep(uRange * 0.94, uRange, ...)`), so almost every house you can see stands full height. Bundle patch only;
`logan-model.js?v=45`. The ai-forge source (`src/features/logan3d/buildings.ts`) should get the same change.

## Moorooka's shops, servos, locals, perks, letters and the possum mission (16 November 2026)

Ash, in a run of messages with Street View photos: more well-known businesses and the petrol stations; the mechanic (one of five car
upgrades), the vet (one of five possum upgrades, a corny joke sign out front), Pandy's lime cordial (sprint), Cr Steve Griffiths
(the 360 kick), the pharmacy (a love potion), Big Boss Pizzas (the best chips ever: a pizza chef outfit), the Willow Hotel (it was
the Red Lion; you can get drunk), the gym (+10% speed on foot), letters at the post office, and the possum mission.

- **Fronts** (`MOO_FRONTS`): Advance Mechanical Centre (93), Greencross Vets (111, with its joke board), TerryWhite Chemmart,
  the Moorooka Ward Office (122), Woolworths, Big Boss Pizzas (180), Snap Fitness, and the Willow Hotel (215: red pergola, green
  banners). Walls found from the survey as `tools/ground/shops.py` does; addresses from the web and the photos.
- **Servos**: kind `pylon`, a pole sign by the kerb facing each way: Ampol (345 Beaudesert Rd, Hamilton Rd corner), BP (1129 Ipswich
  Rd, beside Starbucks), 7-Eleven (841 Ipswich Rd, Black St corner). Placed by corner or by street number, so near enough, not exact.
- **Locals** (`MOO_LOCALS`, `townLocals`): each has a name tag; walk up (drive up to the mechanic, run up as the possum to the vet)
  and a card offers what they do. Pandy gets her tag in `townHome6`. Ash at number 6 now cycles through his lines while you're near.
- **Perks** (`townPerks`, localStorage `an3d-perks`, this device only): `car` and `possum` (one upgrade each, applied over Settings
  by `townPerkRide`), `cordial` (Shift or the Sprint button: 1.5x on foot), `fit` (1.1x on foot), `kick` (the 360 kick replaces
  Spin), `potions` (up to 3), `chef` (others see you as the chef; you see yourself in third person). A drink at the Willow sways you
  for a minute or two and stops you driving.
- **Love potion**: Emotes gives it to the nearest player on foot within 40 m (relay action `potion`); their app walks them after you
  for 30 s.
- **Letters** (`townMail`): posted to ntfy topic `awesome-news-town-mail-k4p9`, kept 30 days in `chat/mail.json` by `tools/mail.py`
  (hourly chat job). Three per 5 minutes. Online players get it within ~25 s; others are told on opening Explore that a letter is
  waiting at the Moorooka Post Office. Not private.
- **Possum mission**: number 6's pool starts it (no more instant gold): gold rings over up to six roofs nearby, a minute to get
  through them all; win and you're the golden possum.

## Moorooka: more businesses and venues, new locals, your look (16 November 2026, later)

Ash: "Add more real moorooka businesses. Not too high res", "Add the bowls club and other missing venues", the doctor near
Woolworths ("Can't drive until you do"), "An African store where I can get new clothes", "a hairdresser, a real one where I can
change my hairdo", Venky out the back of 10 Beaudesert Road ("Fix up this house"), and Sue on Bohain Street with bread.

- **Placed by the Queensland address register** this time (PlanningCadastre/LandParcelPropertyFramework layer 0: street number,
  name, type and locality in title case), which moved three from the first round: Advance Mechanical Centre (93) is north of Helles
  Street, the ward office (122) is the building with the car park in front, and Big Boss Pizzas (180) is a building further south
  (its old spot is now Rooka Acai). The 7-Eleven and Ampol signs moved to their own lots.
- **New fronts** (plain signs, one texture each): the Woolworths centre as a row (Woolworths, Brumby's, Sushi Guru, Botanicafe,
  Barra Boys, Moorooka Medical Hub), Roo Kitchen & Bar, Istanbul Kebabs, Rooka Acai, Ho Choi (in the 204 row), Red Rooster, Coles
  Express with Gloria Jean's and Subway, The Vanilla Lab, Star Seafood, The Clubhouse Moorooka (the old bowls club, 76 Koala Road,
  with Bean on the Green), Moorooka State School, St Brendan's School, and 398 Tarragindi Road as a row (Vizzeto, Go Thai, Sheesh
  Mahal, Todd and Pup). Servo signs added for Coles Express, Pearl Energy and Moorooka Servo. A new front kind, `row`: one sign per
  business along a wall.
- **Locals**: the Doctor (Medical Hub: sobers you up; drunk now stays, on this device, until you see them), Made in Africa (in the
  Ranchhod Arcade: five shirts), A La Mode Hair (seven styles, seven colours), Venky (chai), Sue (walks Bohain Street; her magic
  loaf makes you a giant for a minute: twice the stride, three times the size for everyone).
- **Your look** travels in your figure's kind as `walk~top.hair.colour` (`.g` for a giant); older copies of the app see "walk".
  With a look of your own you see yourself in third person on foot, as the chef and the construction worker do.
- **Venky's house**: a front door, porch roof on posts, steps, patio and pot plants on the side facing number 6 (one small piece).

## Moorooka's bus drives itself; Little Village yoga (16 November 2026)

- Ash: "I want the bus to actually move by itself and stop every now again so I can get on. Drives without me moving it. I'm a
  passenger." The drivable bus at the Beaudesert Road stop is gone; `townTraffic` runs one bus (`T.traffic.bus`) round the main
  roads with the traffic, a little slower, stopping every 250 to 450 m (away from corners) for 12 seconds. Walk up while it's
  stopped: Get on the bus. You ride as a passenger (the `ride` mode used for riding with other players, with `ride.local` the bus):
  the view follows it, and Get off works at a stop, out of the kerb-side door. With you on, it never jumps elsewhere as the traffic
  does when stuck or too far away.
- Ash: "The rising sun is now little village. You can do yoga there and learn the yoga emote." 108 Beaudesert Road is Little
  Village; its yoga teacher runs a short class and you learn the Yoga emote (perk `yoga`).

## Possum's house from the aerial photo; grip, jump, disco ball, doctor pointer; traffic follows you (16 November 2026)

- **16 Kingwell Street** (the possum's house) wears Queensland's 10 cm aerial photo on its roof: `town3d/moorooka/possum-house.jpg`
  (18 KB, 352 x 400 px over 22 x 25 m), draped 6 cm over the model's roof in 0.4 m squares inside the surveyed outline, edges snapped
  to the walls, shifted about a metre to line up (roofs lean in an aerial photo). Loaded only when the possum is built.
- **Grip**: the button now shows only when there's a car to grip (or "Let go" while holding), and sits above Jump instead of over it.
  Hop out of the possum while it grips a car, get in and drive that car: the possum stays on the roof and rides along.
- The possum turns another 30% slower.
- **Sue's bread** now lets you jump on foot (Space, or Jump on a phone; others see it), instead of making you a giant.
- **Drunk**: a red pointer at the top shows the way and distance to the doctor; and a **Disco ball** emote while drunk (a mirror ball
  drops in over you, spins, and throws coloured beams round for nine seconds; other players see it).
- **Post office**: after sending, it offers to share the app with the person.
- **Traffic follows you**: it used to stay within 800 m of where Explore started (number 6), so away from there no cars moved. Now,
  450 m on, it re-centres on you and brings the out-of-sight cars round (the bus too, unless you're on it).

## Logan council: cars out of the walls, solid walls, sliding doors, golden car on the ground; left-hand traffic and more (16 November 2026)

- **Logan map data** (`town3d/logan/map.json`, precinct cars): the red and the blue car touching the administration centre's wall
  moved 1.2 to 1.6 m clear, one by the annex nudged out, and four parked inside another building (6076 to 6095, -13375) removed.
- **The precinct's ground** is laid 25 cm over the terrain (`precinct.ts` GROUND): Logan's config has `lift` (the precinct box and
  0.25), added by the app's ground function, so the golden car, the other cars you drive and people stand on it, not in it.
- **Council building** (`townCouncil`): the precinct's buildings are solid to walk into too (`T.solid`, `T.solidWalk`; on foot you slide
  along a wall), and the entrance has two glass doors that slide apart as you come within 6 m, with the dark of the foyer behind.
  The model's own static glass there is taken out (bundle patch, `logan-model.js?v=45`).
- **Traffic drives on the left** (it was on the right); the bus lets you off on the kerb side.
- **The construction worker's button** sits above Sprint and Jump, twice the size, with ON/OFF on it.
- **Pandy's cordial** lasts 10 minutes (she tops you up); **new clothes, hair and the chef no longer switch you to third person**.

## Builder: Move tool and fuller suggestion reviews; Moorooka's footpaths joined up (16 November 2026)

- **Move** (builder toolbar, between Light and Delete): tap a thing to pick it up, tap where it goes. Your own strokes (path or
  concrete, grass, road) keep their shape and move; something put in moves (one published by someone else is taken out and put in
  again where you tap); a parked car or a tree of the model's is taken out where it was and put in where you tap.
- **Reviewing a suggestion** now lists what it does: strokes by kind with total length and average width, what was put in, what was
  taken out, and the street it's on or near (from the town's street data).
- **Footpaths joined up** (`town3d/moorooka/town.json`, `footpaths`): where one stretch of a street had no footpath on a side between
  two stretches that do (under 150 m long, the street running straight on), that side now has one too, at the average of its
  neighbours' distance from the kerb: 50 gaps (Ash: "need to fix up some paths so they are connected"). Data only; a rebuild of the
  surface from ai-forge would bring the gaps back unless the same rule goes into `build_surface.py`.

## Fronts closer to the photos; council doors on the paving (16 November 2026)

- From Ash's Street View photos: Advance Mechanical Centre's name on a red band across the whole front, with the yellow kerb; the ward
  office on a red band; the vet's pole sign with its green cross; TerryWhite Chemmart's strip as a row of green signs (TerryWhite
  Chemmart, PHARMACY, CareClinic) with the hair salon and cafe beside; Snap Fitness's two stairs with red rails. Front options:
  `band`, `pole`, `rails`, `kerbPaint`.
- Logan's sliding doors stood at the building's average floor height, which was below the paving at the door ("in the dirt"); they
  now stand on the precinct's ground at the door.


## Logan council: the forecourt is concrete, not dirt (16 November 2026)

- The ground under the entry canopy was drawn as tan exposed aggregate (kind 5), which read as dirt around the sliding doors (Ash: "Fix
  Logan door"). In `town3d/logan/map.json` (precinct `ground`), that one shape is now light concrete (code 81 to 65: kind 4, the
  lighter tint), like the paths in the aerial photo. Data only; the other kind 5 paths are unchanged. If the precinct is rebuilt in
  ai-forge, make the same change there.

## Moorooka: real names and the photo shops made realistic (16 November 2026)

Ash: "Use the real business names, we are making a mini moorooka here. Use the photos I gave you to make it realistic".

- **Real names** in place of the placeholders (each from a business listing at that address): Yeshi Buna, Ethio African Cafe (Shop
  1/131, left of the post office, was "Butcher"); Cutting Master Barbershop (147, was "Barber"); David Stephensen Optometrist (195-197,
  was "Optometrist"); Eddy's Barber Shop (190-204, was "Barber"); The Cleo Collective hair salon (2/116: its "cleo" sign in script and
  its HAIR SALON sign) and The Cheesecake Shop in the pharmacy row (were "Hair salon" and "Cafe"); the ward office's sign reads
  "Councillor Steve Griffiths, Moorooka Ward Office" as the real one does. All are in Jump to.
- **From Ash's photos:**
  - Greencross Vets: a cream cottage under red tiles (the model's grey box had dark glass across its front), its Vet sign and letter
    board on two posts by the corner, the joke a line at a time.
  - The ward office: white render, a flat roof, the deep red fascia with its raised middle and the councillor's sign, teal-framed glass,
    and the tall black sign by the car park.
  - Advance Mechanical Centre: dark navy, a flat roof, the 93 on the wall, its posters, the tall red sign by the kerb and a concrete
    forecourt.
  - Snap Fitness: the car park under it, the copper laser-cut screen across the first floor with the sign on it, the red frame, and the
    stairs up each end between red walls.
  - The pharmacy row: glass shopfronts under a dark fascia, the green MOOROOKA and CareClinic window graphics, the Cheesecake Shop's mint,
    and a grey iron roof. The Willow: dark timber.
- **How the colours get in:** `moorooka-model.js` (`?v=34`) is patched to ask `window.anStyle(x, z)` about each building (by the mean of
  its outline's corners) for its kind, wall, roof and understorey colours, a flat roof, or no shopfront (`noShop`: the model puts a
  generic glass shopfront and awning on every wall facing Beaudesert Road along the shopping strip, which is what the vet had). The list
  is `MOO_STYLE` in `app.html`. `moorooka-model-am.js` (the beta page's) is not patched.
- **Not done:** the two plain shops at 145-147 and the one with posters at 204 have no name on the photos or in the listings, so they stay
  plain. "Yeshi Buna" is the 2026 listing for Shop 1/131; the older photo showed a butcher there.

## Logan council: taller doors and a foyer you can walk into (16 November 2026)

Ash: "Logan doors still too low. I can't walk in building".

- `logan-model.js` (`?v=41`) is patched so a wall whose two ends match a gap in `window.anDoorGaps` ([x0, z0, x1, z1, top]) is drawn
  only above `top`. `app.html` sets the gap to the council's door wall (`COUNCIL_GAP`: map.json's entry.doors, top 47.6 m, about 3.55
  m over the paving).
- `townCouncil` draws 2.9 m sliding doors with glass above them up to the wall, and jambs either side. Behind them is a foyer, 4.4 m
  wide at the doors and 8 m wide further in, 9 m deep. It has a counter, a timber wall with a sign panel, and benches. The room is
  unlit (`unlit: true`) with its shading painted on, because the outdoor light turned its ceiling olive. `T.solid` leaves the foyer
  walkable; the rest of the building stays solid. Logan's `addParts` has no textures, so the sign is a plain panel.

## Link previews for the local apps (16 November 2026)

Ash: "Improve sharing link images". Moorooka News and Coastline News links showed the old Awesome News card, and The Logan Wire's
was plain text. Each local app's `local/<slug>/share.png` is now its town from the 3D model, with the app's icon, name, tagline and
colours. They're made by `tools/share_cards.py`; run it again after a new `explore-share.jpg` or a change to `local/brands.json`.
The pages ask for `share.png?v=2`.

## Explore link previews (16 November 2026)

Ash: "Better share links 4 explores". Each 3D model's link preview (`local/<slug>/explore-share.jpg`, used by `/<suburb>/explore/`)
is now a closer view of the town: Moorooka's Beaudesert Road shops, Logan's council building and Inverloch's inlet. Each card has
the Explore icon, "Explore <town> in 3D" and three chips. `tools/share_cards.py` makes these and the local apps' cards from
`local/<slug>/explore-shot.jpg`, a 1200 x 630 render from Explore. The pages ask for `explore-share.jpg?v=2`.
Since 27 December 2026 that's only Logan's: Moorooka's is the vet's sign and Inverloch's is the Rotary clock ("Moorooka Prime's front page" and
"Inverloch Prime goes by its own name", at the end).

## Logan on phones: a half-size ground photo (16 November 2026)

Logan crashed on Ash's iPhone (the tab ran out of memory and reloaded). Its ground photo, `ground.webp` at 4096 x 3456, takes about
75 MB of graphics memory. On a touch screen (`window.anSmallGround`, set in `app.html`), `logan-model.js` (`?v=42`, patched where it
names its files) and the preload use `ground-2k.webp` (2048 x 1728, about 19 MB) instead. Computers still get the full photo. If
`ground.webp` is remade, remake `ground-2k.webp` from it (Lanczos, WebP quality 86).

## The 3D models' own site: no news (16 November 2026)

This repo (3dModels) is the copy of Awesome News that becomes Explore's home. Ash: "The new sites don't need news". `NO_NEWS` in
`app.html` (true here): `loadStatic` never fetches the news; a town's page (`/<town>/explore/`) opens its town straight away, and the
home page, or leaving a town, shows a picker of the three towns (`townPicker`). The weather still comes from Open-Meteo. The publish
workflow builds the pages only (no news download, no schedule). Checked: phone size, home picker, Moorooka opened from it, the
two-finger stick test after 11 minutes of play, leaving back to the picker, no news requests, no errors.

## Moorooka on phones: a half-size ground photo (16 November 2026)

Ash: "When I load moorooka it loads, I play for 2 secs, crashes, reloads, and is then fine". Moorooka's `ground.webp` is 4096 x 4096,
about 89 MB of graphics memory, and the sharper ground tiles that arrive a couple of seconds in pushed the phone over. On a touch
screen (`window.anSmallGround`) `moorooka-model.js` (`?v=35`, patched where it names `ground.webp`) and the preload use
`moorooka/ground-2k.webp` (2048 x 2048, about 22 MB). Rebuilding the model from source loses the patch: put it back.
## Logan on phones: lighter in memory (16 November 2026)

Logan still closed on Ash's iPhone ("By break I mean the app closed on my iPhone"). Its meshes held about 230 MB in JavaScript as well
as on the graphics card. `logan-model.js` `?v=43` (patched in the bundle; rebuilding from source loses it, so put it back):

- the precinct's ground is cut into triangles of up to 14 m, not 7 (1.05 million points down to 365,000);
- the precinct's buildings, furniture and wires, the footpaths and the blocks call `window.anFreeCpu(mesh)` (in `app.html`). On a
  touch screen it lets go of each mesh's JavaScript copy once it's on the graphics card. Nothing reads them back (no raycasting).

JavaScript memory after loading on a phone-size test: 418 MB before, 258 MB after.

## Moorooka: the possum stands on the roofs as drawn (16 November 2026)

Ash: "The possum falls into many roofs". The possum worked out each roof's height from `town.json` (eave and ridge) with a guess at
its shape: a hip rising evenly from every wall. The model draws gables as well as hips, on one or more rectangles fitted to the
building, with overhangs, so near a gable end the guess was well below the drawn roof and the possum sank into it.

- `moorooka-model.js` (`?v=38`) is patched in `$_` (the function that raises each building) to tell `window.anRoofRec(...)` what it
  drew: the top of the walls, the building's frame (middle and turn), and either a flat roof, a ring roof (inset and rise), or each
  rectangle's roof (gable or hip, middle, half sizes, rise, overhang).
- `app.html` keeps those in one shared array of numbers (`anRoofs`, found by the building's middle) and the possum's `roofAt` uses
  them first. Buildings the model raises another way (the detailed houses near number 6) keep the old guess.
- On a test, 367 of the 378 roofs within 300 m of the possum were found this way.

## Moorooka: the shopping strip's roofs (19 November 2026)

Checking the Beaudesert Road shops against Street View showed most of them under big gable ends facing the street, like barns, in
the model's grey-green, where Street View has flat roofs behind parapets in white, cream, pale grey and brick.

- A `MOO_STYLE` entry's `kind: 2` alone does not give a flat roof: a shop with a roof more than 1.3 m high gets a gable over its
  longer side, which on a narrow, deep shop puts the gable end on the street. Add `flat: true` for a parapet (and air conditioners
  on the roof).
- `moorooka-model.js` (`?v=42`, patched in the bundle; rebuilding from source loses it, so put it back): `hip: true` in a
  `MOO_STYLE` entry gives a hipped roof (the roof-type bits of the building's flags set to hip, and a shop's roof drawn by the
  house roof code instead of the shop's gable). Used for the RSPCA op shop (143), AMehdi (139) and Rooka Acai's corner.
- Eighteen buildings styled from Street View: fourteen flat roofs in their real colours along both sides of Beaudesert Road
  (131 to 205), the RSPCA op shop's salmon tiles, AMehdi's red tiles, and 102's white Queenslander.

## Moorooka: servo canopies on posts (19 November 2026)

Checking the businesses against Street View (Ash: "check for errors in current ones") showed the BP at 1129 Ipswich Road's canopy
drawn as a solid 7.5 m block with windows, carrying National Storage's sign, and the Ampol's and Pearl Energy's canopies the same.

- `moorooka-model.js` (`?v=41`, patched in the bundle; rebuilding from source loses it, so put it back): a `MOO_STYLE` entry with
  `canopy: { band, stripe, under, post }` draws the building as a canopy. `anCanopy` (just before `$_`) draws the fascia round the
  edge (`band` metres deep, white with the brand's `stripe` across it), its inside face, the underside (lit as if it faced up, and
  glowing at night like the canopy's lamps) and two rows of posts down to the forecourt. `K_` (the solid test) skips canopies, so
  you can walk and drive under them. Give a canopy `kind: 1` and `flat: true` so it gets a flat roof and no windows.
  The inside face sits 8 cm in from the fascia (`?v=45`): on the same outline the two flickered through each other on an iPhone
  (Ash, 19 November 2026: "This issue occurs a bit", at the Moorooka Servo).
- The BP's pylon is where Street View has it, on the grass between the driveways (it stood 40 m up the road, placed by number), and
  National Storage's sign is on its own three-storey charcoal building behind the BP.
- The Coles Express at 1029 Ipswich Road is a Reddy Express now (Street View, September 2024): renamed, its canopy done the same way
  with Reddy's red stripe, and its shops in their order along the front (Subway, Reddy Express, Gloria Jean's drive-through).
- Two more canopies (Street View): BP Annerley (810 Ipswich Road) in BP's green, with its pylon by the footpath (it had none, and
  Bold's post stood on a solid block), and the 7-Eleven at 841 Ipswich Road. `moorooka-model.js` `?v=43`: `stripes: [[r, g, b], ...]`
  (bottom to top) for a fascia with more than one stripe, the 7-Eleven's green, red and orange.
- Each canopy stands on a concrete pad (`pad: [r, g, b]` to change it), its corners on the terrain: the ground plan had lawn
  where the block stood.
- The 7-Eleven at 642 Toohey Road, Salisbury, the same way (Kebabland had been put on its canopy); Kebabland Express is on the
  building behind it, with the 7-Eleven's shop.

## Moorooka: no kerbs down the middle of the divided roads (20 November 2026)

Ash, 19 November 2026: "there are tonnes of roads and paths issues to fix". On Beaudesert Road and the other divided roads
each one-way carriageway had kerbs on both sides, so its inner kerb stood in the middle of the road as a thin raised strip.
Where the two carriageways were not parallel these strips zig-zagged across the lanes, and the generated footpath on the
median side made white wedges on the road. The ground plan draws these roads as one surface, with no median.

- `moorooka-model.js` (`?v=45`, patched in the bundle in the kerbs builder `x1`; rebuilding from source loses it, so put it
  back): for a one-way carriageway (`flags & 4`) with a name, a kerb point, and the footpath beside it, are left out when
  a carriageway of the same street is within about 8 m beyond the kerb (probes at 1.4, 3.2, 5.5 and 8 m past it, through
  `RoadIndex.near`). Other streets and the outer kerbs are unchanged.

## Moorooka: drives, paths and fences joined up; trees and light poles off the paths (20 November 2026)

Ash: "With the new houses ... you'll need to reconnect paths, fix driveways and fences", "now houses are good, just need to fix
paths, then remove trees and move trees slightly off paths" and "Also light poles on paths". How it was done is in
`tools/ground/README.md` (`fronts_ground.py`, `fronts_cuts.py`, `lamps_fix.py`).

- The ground now agrees with the Street View house fronts outside the designed square: 459 drives laid where there were none,
  195 rule drives moved to where Street View has the drive (611 were already within 3.5 m and left), 46 crossovers added, 482
  front paths carried across the verge to the footpath and 68 laid from a gate. About 35,000 m2 of ground changed in 70 blocks.
- Fences open where the paving crosses them (`c` on each front in `MOO_LITE`, 1,018 openings on 859 fronts), instead of at
  Street View's gate and drive (`gap`, `d`), and the drive slabs are gone (the ground draws the drive). Inside the designed
  square the ground (from the aerial) is trusted and the fence is cut to suit it. Businesses with a forecourt (`p`) are as they
  were.
- Trees: 2,875 moved off paths, drives and streets to the nearest clear spot within 4 m, 46 removed where there was none; trees
  in car parks were left. Cars on a moved drive moved with it (15) or went (36), and 44 parked across a new crossover went;
  696 front fences in `yards.bin` gave way to the house's own, and 100 yard things on new paving went.
- Light poles (`moorooka-model.js` `?v=46`, patched in the bundle; rebuilding from source loses it, so put it back):
  - `lampOff` stands each pole on the grass between the kerb and the footpath, or behind the footpath, from the footpath
    sides in `town.json`, instead of 1.4 m from the kerb whatever is there.
  - `town.lampFix` then moves the poles still on paving (read from the ground): 672 moved, median 0.5 m, at most 8.4 m along the
    street; 96 on paved shopfront verges stand 0.6 m behind the kerb. Poles on concrete went from 253 to 37 (24 of those on
    fully paved verges).
  - `window.anLampSpots` (x, y, z, heading per pole) is what `lamps_fix.py` reads.

### Part 6 of the Street View houses (20 November 2026)

- 215 more house fronts drawn from 274 more Street View records (Ipswich Road, Evesham Street, Fegen Drive, Mametz Street and the end of Beverley Hill
  Street), 2,742 recorded so far. Same pipeline as above: `fronts_ground.py` (175 drives laid, 40 rule drives moved, 5
  crossovers, 62 paths linked to the footpath, 11 laid from a gate; about 6,900 m2 in 63 blocks), then `fronts_cuts.py`, then
  `lamps_fix.py` (read again with `lampFix` taken out first, so its keys are where the model stands each pole).

### Part 7 of the Street View houses (20 November 2026)

- 233 more house fronts drawn from 296 more Street View records (Longueval Street, Hamilton Road, Holmes Street, Whittle,
  Beulah, Gratwick, Fleurs and Unwin Streets, Northview Outlook, Glendale Grove, Cornford, Moresby and Heilly Streets and
  Tarragindi Road), 3,038 recorded so far. Same pipeline: `fronts_ground.py` (158 drives laid, 30 rule drives moved, 21
  crossovers, 68 paths linked to the footpath, 10 laid from a gate; about 5,800 m2 in 57 blocks), `fronts_cuts.py`, then
  `lamps_fix.py` (7 more poles moved off new paving).

### Part 8 of the Street View houses (20 November 2026)

- 318 more house fronts drawn from 395 more Street View records (the rest of Tarragindi Road and Timbury Street, Blackburn
  Street and Lane, Barford, Clifton, Tonks, Rabaul, Belair, Rachael and Charmaine Streets, Nettleton Crescent, Cutler Avenue
  and a few on Industries Road, Zonnebeke Street, Eric Crescent and Tennessee Avenue), 3,433 recorded so far. Same pipeline:
  `fronts_ground.py` (198 drives laid, 48 rule drives moved, 7 crossovers, 103 paths linked to the footpath, 17 laid from a
  gate; about 8,400 m2 in 61 blocks; 51 trees moved off paving, 77 drawn-over front fences dropped), `fronts_cuts.py`, then
  `lamps_fix.py` (778 poles moved in all, 3 more than before).

### The construction worker takes out more (20 November 2026)

Ash: "As the construction worker let me delete more things. Try to make the interface easier to use. No need for things the
possum can create other than a trees", "Let's drop the business indicator with the yellow square, 8 Beaudesert rd has a
duplicate fence".

- **Delete takes out more:** a front fence, wall or hedge (the Street View fronts, `MOO_LITE`), one of the model's own
  fences (side and back fences), and a street light, as well as parked cars, trees, people and what was drawn. Each is a
  point in the map edits: `gone.fronts`, `gone.fences` and `gone.lights`, saved, sent and approved like the rest
  (`tools/town/add_edits.py` knows them). A tap hits a fence when it lands on it on the screen or within 26 px of its middle,
  and the nearest thing to the eye wins. Undo puts it back.
- **How:** `townHousesLite` draws the fronts again without the ones taken out (about 2,200 fronts, once a tap).
  `moorooka-model.js` (`?v=47`, patched onto the bundle): `h1` builds the fences in 560 m cells and can build one cell again
  without the fences taken out; `R1` (the street life) can squash a street light to nothing in its instanced lights and
  pools; the model's `setMore({ fences, lights })` does both, and `fenceSegs()` hands the app the fence lines to pick from.
  `setMore` is replayed into the sharp model when it's swapped in, like `setRemoved`. On the light setting the model draws
  no fences, so there are none to pick there.
- **Easier to use:** the tools are Path, Grass, Road, Tree, Car, Light, Move and Delete (small trees, bushes and flowers
  are the possum's, which still plants all four); on a touch screen the buttons are 40 px tall; Delete turns red while it's
  on; the locate button hides while editing (the bar ran under it) and the line of help keeps clear of the pencil.
- **The little business name tags with the yellow mark are gone** (`townLocals`).
- **6 and 10 Beaudesert Road had their front fences drawn twice:** once in the street detail (`townNo6`) and again from the
  Street View houses. The Street View copies are taken out. `fronts_cuts.py` used to add another `c` to a front each time it
  ran, rather than replace it (325 fronts had two to four); it replaces it now, and the repeats are gone.
- A search for any other front drawn twice found one: the corner hedge of 131 Goodwin Terrace, recorded again for 181 Vendale
  Avenue. It's drawn once now.

### Walls that flickered (20 November 2026)

Ash: "Look for this bug throughout the app, colours flashing strangely on Venky's house. Happens elsewhere too" (a phone
screenshot: a dark band along the foot of the wall, striped with the wall's own colour).

- **The cause:** two surfaces drawn in exactly the same place, so the phone can't tell which is in front and shows bits of
  each, changing as you move. At Venky's (12 Beaudesert Road, one of the six lots by number 6 the model draws in detail,
  `vu`) the foundation box stood as high as the ground on the uphill side (0.78 m), but the weatherboards start at 0.3 m:
  the 0.5 m between was foundation and wall at once. The foundation now stops under the trim (`R` no higher than `p - 0.28`),
  so nothing overlaps (`moorooka-model.js ?v=48`). Of the six detailed houses, Venky's was the one with this much slope.
- **Also, everywhere:** every flat-roofed building (shops, units) had its parapet start 5 cm below the top of its walls, in
  the same plane: a thin flickering line along the roof edge. The parapet now starts at the top of the wall, in Moorooka
  (`$_`, `?v=48`) and Inverloch (`inverloch-model.js ?v=21`, a patch on the bundle: when Inverloch's model is rebuilt from
  ai-forge `claude/inverloch-combined`, make the same change in its buildings source). Logan's buildings don't do this.
- **And two more fronts drawn twice:** 9 Bohain Street and 18 Beaudesert Road are lots the model draws in detail, with
  their own fences, and the Street View houses drew a front fence on each as well. The Street View copies are out, and the
  house generator skips the six detailed lots from now on.
- Checked at phone size (software renderer): Venky's wall from both ends, before and after, with the trim and foundation
  coloured to show where each starts and stops.

### Unstick (20 November 2026)

Ash: "If the player moved the control stick forward and back over 5 seconds they are likely stuck, show a above boost anti
stuck which teleports to closest road".

- **When:** driving (a car, the golden car or the bus), forward and back have both been pushed in the last 5 seconds while
  the car has stayed within 6 m of where it was all that time. An orange **Unstick** button shows just above Boost (placed
  from wherever Boost is, so it follows the phone and desktop layouts); U on a keyboard. It goes once the car is 12 m on, or
  after 20 seconds.
- **What it does:** puts the car on the nearest road (any street the model lights, not lanes or paths), in the left-hand
  lane (the middle of a one-way carriageway), facing along the road the way it was pointing (a one-way street: its own way),
  stopped. If something's in the way there it tries up to 20 m along the road either way.
- **Cost:** a check of where the car is twice a second while driving; the roads are the traffic's own list (`T.roadsAll`,
  already loaded), searched only when the button is tapped. The stick listeners are untouched.

### Saving map edits and kept views to this site (20 November 2026)

Ash: "how do i get the github key you need for htis". Explore's Save (map edits, with the GitHub key) and "Use this view for
everyone" asked GitHub to run workflows in the Awesome News repo, as the copy was made: what was saved landed in Awesome News's
`edits.json` and `wxcams.json`, never on this site. Now they run here: `.github/workflows/town-edits.yml` (adds the edits to
`town3d/<town>/edits.json` with `tools/town/add_edits.py`) and `keep-view.yml` (files the view in `local/wxcams.json`),
copied from Awesome News, each then starting Publish (a push made by a workflow doesn't start one by itself). The app sends
them to `GH_DISPATCH_3D` (this repo). The key: a fine-grained personal access token with access to Ashley-Pettit/3dModels and
the Actions permission set to read and write, pasted into Explore's Settings, "GitHub key (just you)".

### Part 9 of the Street View houses (20 November 2026)

- 246 more house fronts drawn from 298 more Street View records (Robinson, Anson, O'Neil, Beckford, Timothy, Abel, Davey,
  Sharon and Abney Streets, Newman Road, Desanne and Kerrianne Places, and a few on Madang, Kibby and Kenway Streets, Evans
  Road and Tennessee Avenue), 3,731 recorded so far. Same pipeline: `fronts_ground.py` (190 drives laid, 27 rule drives
  moved, 10 crossovers, 71 paths linked to the footpath, 13 laid from a gate; about 5,800 m2 in 68 blocks; 42 trees moved off
  paving, 80 drawn-over front fences dropped), `fronts_cuts.py`, then `lamps_fix.py` (780 poles moved in all).
- The house generator skips the six lots the model draws in detail (6, 10, 12, 18 and 2 Beaudesert Road, 9 Bohain Street),
  so their fences aren't drawn twice.

### Inline Physio fixed up (21 November 2026)

Ash: "Fix up the inline physio". Checked against Street View (May 2024) from Beaudesert Road and Helles Street:

- The cottage sits 2.5 m further back (MOO_STYLE `shift` [-6.89, 1.24], the sign's `a`, `b`, `kerb` and `across` with it), behind a lawn
  (`lawn`: a green patch drawn on the ground, like the mechanic's concrete `pad`).
- The verandah covers only the door half and runs 1.4 m past the end towards Helles Street, on dark posts (`veranda.x0` and `veranda.out`,
  new), with the board on it over the door.
- The neighbour's timber fence stops at the physio's corner and has no brick under it. The street light in front of the sign is moved to the
  Helles Street corner (`lampFix` in `town.json`), where the real pole is.
- The navy fence down the Helles Street side is real (65 Helles Street, the same corner lot): left as it is.

### The physio's signs (21 November 2026)

Ash: "Main problem is the 3 signs, main one is in a roof. One on a window, 3rd one on a door". Found by casting rays at the front
wall: the window is 1.0 to 3.0 m along it, the door 5.5 to 6.5 m, and the building's gable leans out over the verandah above about
3.4 m (the board stood into it). The board is now 0.5 m tall, on the verandah's top over the door (`veranda.sign` takes a fourth
number, the height it starts at, 2.6 m unless given), and the "physio" and "pilates" posters are on the bare wall either side of
the door.

### Part 10, the last of the Street View houses (21 November 2026)

- Every house in the address register is now recorded from Street View: 3,982 records, 2,392 fronts drawn in the rest of
  Moorooka (204 more in this part). The last streets: Muriel Avenue, Gladstone Street, Cobden Street, John Bright Street and Coin
  Street, and the 76 that Street View first showed black. Those were the "seed" tab sitting behind another tab in the browser
  pane, where Street View doesn't draw, not missing coverage.
- Same pipeline: `fronts_ground.py` (173 drives laid, 12 rule drives moved, 5 crossovers, 34 paths linked to the footpath, 11
  laid from a gate; about 2,900 m2 in 66 blocks; 17 trees moved off paving, 65 drawn-over front fences dropped), `fronts_cuts.py`,
  then `lamps_fix.py`. The physio's light is put back at the Helles Street corner after `lamps_fix.py` (its `lampFix` entry,
  `-2292,-5198`), as #123 placed it.


## Moorooka's roads: kerbs round the corners, no lines in the junctions (21 November 2026)

Ash: "Once you've finished the houses fix up all the roads". A survey of junctions across the suburb (from above and at a driver's
eye height, after the sharper ground had loaded) found the road surface itself sound: every street's centre line lies on asphalt
the whole way. What looked wrong at every junction:

- **Kerbs stopped short of the corners.** Each street's kerb ended where it came near the cross street, so at every corner the
  rounded asphalt had no kerb. The kerbs builder (`moorooka-model.js` `?v=49`, patched in the bundle in `x1`; rebuilding from
  source loses it, so put it back) now notes where each run of kerb ends, pairs each end with the end round the corner from it
  (the two kerb lines must meet ahead of both within 16 m, at 25 degrees or more, each kerb's verge facing the other street), and
  joins them: straight on to a 5 m round corner (the corner the ground plan uses), then on to the other kerb. A join that would
  cross any street is not drawn. 1,102 corners are joined. `window.anKerbCorners` gives the count.
- **Centre dashes ran into the junctions**, and past the give-way lines. Dashes are now laid after every street is known, and a
  dash is left out where either end or its middle is within half the width plus 2.5 m of a street with another name.

Not changed: the ground plan (the asphalt, verges and footpaths), the give-way lines (already across the left half of the side
street, just back from the main road), and the low-detail ground drawn before the sharper ground arrives.

## Fences off the paving, kerbs out of the road, cars off the footpath (21 November 2026)

Ash sent three photos from his iPhone: a white picket fence standing across a paved front, kerbs in the asphalt at the Bohain
Street junction, and Brisbane Car Yard's front row of cars on the footpath. Each was fixed everywhere it happens.

- **Low front fences** (`yards.bin`, kind 13, from `suburb_yards.py`): each was checked against the ground plan. 37 that run onto a
  street's carriageway and 145 that run square to every street within 25 m (diagonally across a lot) were misplaced and are gone;
  50 standing mostly on paving went too; 167 that cross a drive or path (paving under the fence and on both sides) are cut there
  (242 pieces left, about 520 m opened). 1,943 are unchanged.
- **The model's boundary fences** (`town.json` `fences`): 492 ran through a drive (paving under them and both sides): they are cut
  there, for runs up to 7 m, or longer where the paving is concrete (a residential drive); long runs on asphalt, between paved
  industrial yards, stay. 131 lay wholly on paving and are now zero length (the model skips them), and 184 pieces were added at the
  end, so every other fence keeps its index and colour. About 2.7 km opened.
- **Kerbs in the road:** where a street's asphalt in the ground plan is wider than its width in the street data (junction flares,
  service lanes), its kerb stood in the road, and some of the new corner kerbs did too. Every kerb point the model draws was dumped
  (`window.anKerbDump`, set before load) and tested: asphalt 0.85 and 1.45 m behind it is a kerb in the road. Those 1 m cells
  (3,660) are `kerbOff` in `town.json` (Int16 x, z pairs, base64); the kerbs builder (`?v=50`) leaves out a kerb point in one, and
  a corner join with any of its points in one. Run three times until no new cells came: 864 corners now, none in the road.
- **Car yards:** the rows of cars for sale started 3.4 m from the kerb, on the verge on most yards. Each yard (`flags` in
  `MOO_FRONTS`) now has `yardFront`, where its own paving starts every 2 m along its front: behind the street's footpath (from
  `footpaths` in `town.json`, or 4 m of verge where it has none) and behind any grass the ground plan shows. A car whose street end
  would be past it isn't placed, and the tube man stands just inside it.
- **Traffic:** Moorooka's moving cars up from 7 to 9 on a phone and 9 to 12 on a computer.

## Houses on hills, the Willow's way in, the bowls club, schools, the Magic Mile, things off the roads (21 November 2026)

- **Houses out of the dirt** (Ash: "Some houses are still inside the dirt"): a building's floor stood at the ground under its
  middle, so on a slope its uphill side was buried: 1,787 buildings by more than 1 m, 285 by more than 2 m. The floor now stands
  on the highest ground under it (its corners and the middles of its walls, `moorooka-model.js ?v=51`, `$_`), and below the floor,
  down the slope, the walls are a darker base. The possum's roofs (`roofAt` in `app.html`) use the same floor.
- **The Willow Hotel** (Ash: "The entrance to the willow hotel is not quite correct. Needs redesign of that building"): redone
  from Street View (October 2024). The way in is at the south corner: steps up from the footpath between two white rendered
  piers, a red slatted canopy over them, the maroon sign, black slatted gates either side, and the timber-clad corner beside.
  The beer garden's low wall and banners run from there to the north end, the bar's glass front behind under a pale awning, the
  round orange logo on a pole by the steps. Its walls are white and grey now (they were dark timber).
- **Beaudesert Road checked against Google Maps** (21 November 2026): the key businesses are still there, except Yeshi Buna at
  131 (closed for good: an empty shop now, and the post office is in Jump to) and the RSPCA Op Shop at 143 (closed for good:
  Clear Radiology now).
- **The bowls club**, Moorooka Sports & Community Club, 76 Koala Road (Ash: "Add the bowls club in low ish res"): three greens
  from the aerial photograph (they match the town data's three "Oval" pitches there), each level, striped, with a pale ditch and
  a shade shelter; 19 lot fences and a tree that crossed them are gone. `townBowls` in `app.html` draws it, with the school and
  Magic Mile pieces, as one shape.
- **Schools** (Ash: "Add a little more detail onto the schools without using too much memory or size"): Moorooka State
  School's 25 m pool (six lanes, concourse, pool fence) and its two tennis courts (green on red, white lines, a tall fence),
  placed from the aerial against the courts' own positions in the town data; a play frame and slide under a shade sail on St
  Brendan's lawn. The pool complex was a 46 by 34 m box in the building data that hid the pool: `MOO_STYLE` can now leave a
  building out (`gone: true`; the bundle skips it and it isn't solid), and the pool, its concourse and change rooms are drawn instead.
- **The Magic Mile:** yellow bollards along each car yard's front (behind the footpath) and a red and white sale banner.
- **Missing key places:** the post office is in Jump to. (27 Hawtree Street was left as the Moorooka Presbyterian Church then. It's St Brendan's Church, and has been drawn and named as that since 25 December 2026.)
- **Off the roads** (Ash: "There are some tress and light posts on roads and some inappropriately parked cars"):
  `tools/ground/lamps_fix.py` now measures the road's edge where the ground plan's asphalt ends (it used the street data's
  width, narrower on junction flares and service lanes) and moves a pole further across the verge if it has to; a second pass
  moved the last 45. Street lights on asphalt: 73 before, 22 after (beside the road on paved ground, none in a carriageway). 103
  trees stood on a street's surface: 27 moved to open ground within 6 m, 76 gone. 27 parked cars went: in a building, across a
  crossover or footpath at the kerb, across or in the middle of the street, or on the grass.

## Signs clear of window hoods, the Willow's steps on its corner, the vet's sign (21 November 2026)

- **Window hoods off shop walls.** Ash: "Quite a lot of the signs are hidden by these things", and the dashes flickering along the
  Guardian's awning ("an example of the flashing"). The house builder (`$_` in `moorooka-model.js`, now `?v=52`) asks
  `window.anNoHood(x0, z0, x1, z1)` for each wall; `app.html` answers true for any wall within 2.5 m of, and lined up with, a front
  in `MOO_FRONTS`. Those walls get no window hoods, and no hood over the front door (`anFront(..., NH)`).
- **The Willow.** Ash: "The stairs are actually on the corner piece", with Street View. The steps, piers, red slatted canopy, sign and
  black slatted gates are now on the short wall facing the Beaudesert Road and Hansen Street corner (`door` in its `MOO_FRONTS` entry),
  and the steps rise to the bar's floor (worked out from the building outline in `poly`, the way the model stands it on its highest
  ground). The timber-clad upper floor with green banners is on the Hansen Street wall (`side`), and the beer garden's wall, with a
  black rail and its banners, runs from the right-hand gate along Beaudesert Road. The fronts' `at()` draws in `FR`, a frame a front can
  switch to another wall of its building for a moment.
- **The vet.** The two trees beside its pole sign are gone, and the sign is 15% bigger (`big: 2.3`).
- **Upgrade chip.** Each upgrade's few words (`UP_SHORT`) show beside its name all the time; a tap still opens the whole story.
- One parked car that stood inside a house is gone.

## Steps down from raised front doors, Yeerongpilly's platform, number 6's path, the pigeon (21 November 2026)

- **Front doors on raised houses.** Since houses stand on their highest ground, a front door on the low side was left in the air
  ("the houses on the hills now often have their doors floating due to the raise"). The house builder now passes `anFront` the ground
  1.4 m out from the door (`GY`, relative to the floor); more than 35 cm down, the door gets a landing, steps down to the ground (18 cm
  risers, 28 cm treads) and two rail posts at top and bottom (`moorooka-model.js ?v=54`).
- **Yeerongpilly Station.** Its station point lies on the track, so the platform builder (`b1`) picked a side afresh every 5 m and the
  platform zig-zagged across the line. It now picks once per station: the side the station is on, or where that's unclear (under 3 m),
  the side further from other rails. The other track is now found anywhere along it, not in a small window that couldn't keep up. The
  two platform outlines mapped as 25 m wide buildings across the tracks are `gone` in `MOO_STYLE`.
- **Number 6.** The lawn stroke over the path from the small white gate to the house (in `edits.json`) is a 1 m concrete path again,
  and the tree by the front fence is smaller (kind 6, 1.8 rather than 3.0). Tree sizes in `town.json` are kind × 256 + height in tenths of
  a metre: change only the low byte to resize one.
- **The pigeon** flies at 40 km/h (12.5 with Shift), sinks at 3 m/s rather than 2.2, and dives faster (14 m/s forward, down to 11.5 m/s).
  Flick shows the green mark when you're near and she has pigeon food for you; each local's chance of news every 5 minutes is 1.5 in 100.
- **Google Maps controls.** The welcome card's second choice is now about the controls only: no map colours, and the mouse is never
  locked with it (drag to look), so the menus can be clicked.
- **The Magic Mile's footpath.** Where a car yard's or car park's asphalt ran straight into Ipswich Road ("the business still stretches
  out onto the main road"), the first 2.4 m past the kerb on each carriageway's outer side is now a concrete footpath
  (`tools/ground/mile_verge.py`, about 680 m2 in eight ground blocks); side streets and roofs are left alone.

## High-set fronts on hillside houses, Ipswich Road's median (21 November 2026)

- **Stairs.** Ash: "There are huge stairs now, is this true to reality?", then "use Google street view again to make them accurate to
  reality. Just don't put the house in the dirt but make realistic". Street View on the steep blocks the model picked (1 Nicholls St, 65
  Homestead St, 22 Beverley Hill St and others) shows Brisbane's hillside houses as high-sets: the floor up on the low side, the space under
  closed in and painted like the house, often with a garage door, and the stairs running along the front to a landing at the door. So
  houses still stand on their highest ground (never in the dirt), and in `moorooka-model.js` (`?v=55`):
  - a front door more than 1.2 m up gets a landing and the stairs down along the wall (whichever side has room), with a sloped rail;
    a door 2.3 m or more up also gets a garage door under the floor beside the stairs;
  - the walls under a floor more than 1.6 m up are the house's own colour (a little darker) with a white band at the floor, a closed-in
    lower level; under a lower floor the base is a lighter painted band than the dark grey it was.
- **Ipswich Road's median** through the Magic Mile and up to the Beaudesert Road corner (Ash: "The magic mile I also mean the business and the
  road. They don't look like the real thing"; Street View: a divided road, two lanes each way, a raised median). `MOO_MEDIAN` in `app.html`
  holds runs of the line midway between the two carriageways and their spacing (worked out from `town.json`'s roads, opening at each side
  street); `townBowls` draws a raised median 1.2 to 6 m wide (spacing less 7.4 m), concrete when narrow and grassed with concrete kerbs when
  wider, rounded at the ends, with a white edge line on the road each side. About 1 km of it.
- **MMG Auto's dealerships** (Moorooka Nissan, Hyundai, Suzuki and the service department) on the north-west side of Ipswich Road
  from Gow Street, from Street View and the aerial: the long showroom strip has a flat roof and pale walls (`MOO_STYLE`), and three
  `MOO_FRONTS` entries give each part its glass front, sign, flags and a yard full of cars behind a clipped hedge (`hedge: true` in
  `townBowls`, in place of the yellow bollards), with Nissan's red pylon by the road. Nissan's yard was lawn in the ground plan and is
  paved now (`tools/ground/yard_pave.py`). A yard only fills with cars when its `what` says car or dealer.

## Beaudesert Road's divider (21 November 2026)

(The first try. It was replaced the same day: see the next section. Its scripts are gone from `tools/ground/beau_median/`.)

Ash: "Can you fix Beaudesert rd. It's 4 lanes of traffic with a divider in the middle". Street View (26, 109 and 131 Beaudesert Rd) and
the 2022 aerial photograph agree: two lanes each way and a raised divider, narrow concrete for most of the way and a planted strip with
trees through the shops and south of them. The model had the lanes but no divider.

- `MOO_BEAU` in `app.html` holds the divider as runs of `[x, z, width, planted]` every 3 m; `townBowls` draws it as a kerb 0.16 m high,
  concrete or planted on top, with a white edge line on the road each side and a rounded nose at each end. About 1.8 km, 650 m planted.
- It was found by inference (`tools/ground/beau_median/`, see the infer-ground-plan skill): `find_median.py` reads a cross-section of the
  photograph every metre along each mapped carriageway and keeps light or green strips with road on both sides, averaged 7 m along so
  dashed lane lines drop out, tracked as one steady line per carriageway; `design2.py` places the divider midway between the two mapped
  carriageways (the map has the road as two one-way halves for most of its length), moved onto what the photograph shows (at most 1.5 m),
  open at side streets unless the photograph shows it carrying on; `refine.py` centres it on the strip and reads its width and planting;
  `smooth.py` smooths each run (a jog goes, a bend stays). `aerial.py` fetches and caches the photograph blocks.
- From Ipswich Road to about Evans Road only. Further south (Rocklea) the layout changes (wide grassed reserves between the two
  halves, an overpass) and the photograph doesn't give a clear line, so nothing is drawn there. Where the two halves run more than 16 m
  apart the ground between them is already the divider.

## Houses back on their own ground (21 November 2026)

Ash: "Change of plans just revert the lifting of houses out of the ground, it stuffed too many houses up". In `moorooka-model.js`
(`?v=56`) a building's floor is back where it was before "houses on their highest ground": the ground at its middle, kept between its
lowest and highest corner, plus 0.1 m.

Then (Ash: "I want to go back to like before the houses were moved up", `?v=57`) what came with the lift went too: the stairs,
landing, rail and garage door at a raised front door, and the closed-in lower level and base band under a raised floor. A front door has
its small step again, as before. Kept: window hoods left off beside shop signs, and `gone` in `MOO_STYLE`. The Willow's steps go up to
the bar's floor worked out the same way, and the "Houses on hills" entry is out of the new-features list.

## Beaudesert Road's median, drawn from the real one (21 November 2026)

Ash, of the divider above: "I want you to fix Beaudesert rd, there is a divider in the middle, looks terrible". Three things were wrong
with it, and all three are fixed.

- **It wandered and changed width every few metres.** It was found by sorting the photograph's pixels into road and not road, which
  tree shadows, cars and painted lines throw off. It is now read off the photograph by eye. `tools/ground/beau_median/` straightens the
  2022 aerial photograph along the road's centre line (`mid.py`, `strip.py`), so the median is a band running across a sheet with the
  station along the top and the offset down the side (`sheets.py`); each island's two edges, what it is made of and the trees on it are
  written down in `real.py`; `overlay.py` draws that back over the photograph to check it. Twelve islands, 2.2 km, from Ipswich Road to
  the overpass south of Evans Road (the first try stopped at Evans Road): concrete in the north, garden beds of clipped shrubs through
  the shops, lawn with street trees and the big trees further south, and the real gaps at the side streets that have one.
- **The road covered parts of it, on a computer.** Explore opens on a light model and swaps in the sharp one (`townModelPair`). The two
  have ground that differs by up to 0.3 m between its points (the sharp one has a height every 5 m, the light one every 10 m), and a
  part made on the first is handed to the second as it is. So a median 0.15 m high was under the road for stretches and stood clear of
  it for others, with jagged ends. The two medians (this one and Ipswich Road's) are now a part of their own inside `townBowls`
  (`medians()`), made again on the new ground when the models swap (`T.bowls.swapped()`, called at the end of `swapTo`), and only if the
  ground did change: on a phone both models have the same ground, so nothing is made twice there (checked at phone size: no second
  make). The ground is also read every 2.5 m along both edges and down the middle, not every 3 m down the centre line.
- **The model's own traffic ran too close to it.** On a one-way carriageway the cars' two lanes were counted out from the carriageway's
  median edge, which put the inner lane 0.6 m from the middle of the road where the two halves are close, and the kerb lane's cars
  along the dashed line. `moorooka-model.js` (`?v=58`, `addTraffic`) now puts the lanes 1.7 m either side of the carriageway's dashed
  centre line (the bus 1.35 m, clear of parked cars, which stand at least 2.9 m out). `design.py` then keeps each island clear of
  where the cars run (2.58 m in from each carriageway's line, and 0.3 m more): where the real island is wider it is cut back, and
  where a turn pocket has pushed it right over to one side a strip of it is kept against that side. Most of it is drawn as it is.
  (Correction, 22 November 2026: `addTraffic` is never called in `moorooka-model.js`, so the change to it does nothing you can see:
  the model has no moving cars of its own. The cars that drive are the page's, `townTraffic` in `app.html`. See "Moorooka's traffic
  in the middle of its lane" below. The islands are still kept clear of both lanes of each carriageway, which does no harm.)

`MOO_BEAU` in `app.html` is each island as points of `[east edge x, z, west edge x, z, kind]` (0 concrete, 1 garden bed, 2 lawn;
3 striped concrete came later, below),
at most 5 m apart and closer where an edge bends; `MOO_BEAU_TREES` is `[x, z, size]`. `emit.py` writes both from `design.py`'s
output. Drawn: a kerb 0.15 m high with a concrete top, or a concrete kerb strip round a bed of shrubs (a clump to every 2.5 m, of
differing height and green) or lawn; a rounded nose painted white at each end; a white edge line on the road along each side; a trunk
and a faceted crown for each of the 32 trees. Points the ground runs straight through are dropped, so the two medians together are
about 11,700 triangles in one part on a phone; 18 KB in `app.html`; about 30 ms to make on a slow test machine at phone size.

To change it: `python3 mid.py`, `python3 strip.py` (fetches the photograph), `python3 sheets.py sheet`, edit `real.py`,
`python3 design.py design.json`, `python3 overlay.py ov.json design.json` and `python3 sheets.py check ov.json` to look, then
`python3 emit.py design.json ../../../app.html`.

Not done: the stretch south of the overpass. (The painted stripes, the turn lanes and their arrows came on 22 November: see "Beaudesert
Road's median: the striped islands and the turn lanes" below.)

## The Bohain Street corner, the median's planted north end, a footpath in pieces (22 November 2026)

Ash, 21 November 2026, with two pictures from his iPhone: of where Bohain Street meets Beaudesert Road, "Fix this up" (the island
between Bohain Street's two arms a ragged patch of lawn, kerbs standing in the asphalt), and of the east side of Beaudesert Road north
of Wharton Street, "Also this on Beaudesert rd" (the footpath as three blobs with lawn between them).

- **The island** is drawn from the real one, like the median: `tools/ground/beau_corner/shapes.py` is its kerb line, the footpath
  across it, the landing where the crossing from Beaudesert Road comes in and its concrete nose, read off the 2022 aerial photograph
  enlarged to 2.5 cm a pixel (`zoom.py`) and checked by drawing them back over it. `corner.py` makes a mesh of it for `app.html`
  (`MOO_CORNER`): a kerb edge 0.22 m wide, concrete and garden bed as triangles on shared points no more than 2 m apart, the walls round
  it, 46 shrubs in the beds, the white lines painted round it out to its painted noses, and the give way line across the south arm.
  `townBowls` (`medians()`) lifts every point onto the ground of the model that is showing, so it is made again with the medians when
  the light and sharp models swap. The 15 November island (16 strokes of lawn and concrete in `edits.json`, which only showed close up)
  is gone.
- **The ground plan round it** (`surface/2_6` and `3_6`): asphalt up to the island's kerb for 3 m round it, bed and concrete inside
  (the plan had the island's north part only, and too small).
- **The model's kerbs on the island's sides** followed the mapped arms, 4.6 m wide where the real ones are about 6 m, so they stood up
  to 2 m out in the road. The 15 kerb points on or within 2.6 m of the island are left out (14 more cells in `kerbOff`); the island's
  own kerb takes their place. Checked by dumping the model's kerbs again: nothing else changed and no new corner was made. The kerbs
  on the park side and the south side follow the plan's asphalt edge and are left as they were.
- **The planted island at the north end of the median** (at the Ipswich Road lights, 30 m long, a garden bed with a paved strip
  down its west side) was missing: the median began at its south tip with a painted nose. It is in `MOO_CORNER` too (42 shrubs), and
  runs on into the concrete median: `MOO_CORNER.j` is where, and the median's first island has no nose there. If the median is made
  again (`beau_median/emit.py`) and its first point moves, run `corner.py` again: it reads that point from `app.html`.
- **The footpath** (`tools/ground/beau_corner/footpath.py`, `surface/3_6` and `4_6`): the photograph has that stretch under trees, so
  the plan had the path in pieces. From 50 m north of the gap to where the path meets the kerb near Wharton Street it is one even
  strip 1.4 m wide, 10.45 m from the road's centre line, which is where the pieces either side already lay; 24 m2 changed. The road's
  own edge there is about 2 m short of the real kerb, as the street data has it, and was left.
- **A second gap of the same kind**, found by measuring both footpaths every metre for stretches with no concrete: the west side for
  6 m north of Durack Street (also under a tree in the photograph), now one strip from the driveway north of it to the corner
  (`surface/5_6`, 16 m2). That check only finds a path that stops altogether for 3 m or more, away from a side street or a driveway:
  a path in pieces with smaller breaks would not show in it, so there may be others.
- Three triangles had been drawn with no normal (a point repeated in a four-sided face): the median's painted noses, its trees' crowns
  and now the shrubs use a triangle of their own (`tri`), lit the way they face.

Cost: `MOO_CORNER` is 26 KB in `app.html` (545 points, 891 triangles, 88 shrubs); the medians and the corner together are about
13,600 triangles in one part on a phone and take about 50 ms to make on a slow test machine.

To change the corner: edit `shapes.py`, `python3 zoom.py` to look, then `python3 corner.py ../../../app.html --kerbs KERBS.json --write`
(KERBS.json: `window.anKerbDump = []` set before the model loads, saved after; without it no kerbs are left out); `look.py` saves it from a local
build, see "The Bohain Street junction's outer sides" below).

Not done: the far-off ground picture (`ground.webp` and the 16 detail tiles) still has the old corner under the new island, which
covers it; the island's painted chevrons.

## People on the footpaths, round the corners, never onto roads (22 November 2026)

Ash: "Fix up footpaths throughout moorooka. They make sure people walk around them properly. Right now they walk onto roads and
disappear". Each of the model's walkers (the strollers, 30 on a computer and 14 on a phone) walked one side of one road end to end
and back, along a line set out from the road's centre. At the road's ends that line ran across the street it met, and every frame
anyone within 1.7 m of a road's edge, or inside a building, simply wasn't drawn: so people stepped off the footpath at each corner and
vanished, and about one in three was hidden at any moment. The shops' sides of Beaudesert Road had no walk at all (the ground plan has
no footpath band there, the shops being paved to the wall).

Now (`moorooka-model.js` `?v=59`, patched by `tools/walkers/footpath_net_patch.py`, which says how) the footpaths are a network:

- Each footpath line is cut where it meets a road, a building or water, leaving pieces of real footpath; where it runs into a shop it
  is drawn in towards the kerb instead. A main road's side with no footpath band (the shops) gets a line 1.6 m from the kerb.
- Each piece's end is joined round the corner to the next footpath when the join stays clear of every road and building, so people
  walk round the block. Nobody crosses a road; at a dead end they turn back.
- It is built a little at a time near the view, about 40 checks of the ground a frame, nearest first (a few seconds to fill in round
  you); nobody is hidden for being near a road any more, so that check each frame is gone. Measured the same way, the walkers' work
  a frame is a little lower than before on average.
- `walkNet()` gives the network to the page, and the walkers on the busy streets (`townWalkers`, the shops and the Magic Mile) use it
  too, so they stop at the kerb instead of walking out into the junction.

Measured (`t/walk.js` in a local build, six places, 90 s): people drawn went from about 21 of 30 to about 28 of 30 (the rest are being
put back near you), and none of the 4,000 places they were drawn at was on a road, nor any of the busy-street walkers'.

## Beaudesert Road's median: the striped islands and the turn lanes (22 November 2026)

The two things left over from the median above ("Not done"). Ash: "Continue".

- **Striped islands.** Four stretches of the median are not planted and not plain concrete in the photograph: they are painted with
  bars (from south of Colebrook Avenue past Wharton Street, from Helles Street to Durack Street, from Pampas Street past Wall Street,
  and south of Evans Road). `real.py` now has a fourth kind for them (`'s'`, written to `MOO_BEAU` as kind 3), and the app draws their tops as concrete
  with dark bars 1.3 m wide and 1.3 m apart, slanted across the island, running on unbroken from one stretch of it to the next. They
  are drawn on the same 0.15 m island as the rest: from above the photograph does not say whether the real ones are raised.
- **Turn lanes.** The right-turn lanes beside the median had no paint. `real.py` now lists what is in the photograph: 29 turn arrows
  (`ARROWS`, as station, offset, which way it travels and which side it turns to) and 24 lines between a turn lane and the through
  lane (`LINES`, dashed or solid). `design.py` keeps an arrow only where the model's traffic leaves room for it (all 29 are kept) and
  holds a line to the edge of that room, then `emit.py` writes them as `MOO_BEAU_MARKS`: `arrows` as `[x, z, the way it travels (x, z),
  the side it turns to (x, z)]`, `lines` as `[dashed, [x, z, ...]]`. The app paints them on the road 0.05 m up, like the median's edge
  lines: an arrow is a 4 m shaft, a turn and a head; a dashed line is the first metre from each point (the points are 3 m apart).
  `overlay.py` draws them over the photograph with the rest (`sheets.py check`).

Cost: `MOO_BEAU_MARKS` is 5 KB in `app.html`. The medians, the corner and the paint are one part of about 15,100 triangles on a phone
(13,600 before) and take about 40 ms to make on a slow test machine; nothing is made mid-game.

Checked on a local build at desktop size, and three of the views at phone size: the four striped stretches, and the turn lanes at
Vendale Avenue, Durack and Pampas Streets, Mayfield Road, Dora and Bracken Streets, Gainsborough Street, Keats Street, Hamilton Road,
Fegen Drive and Evans Road, each looked at the way its traffic comes.

Found while testing, not fixed here (it is on `main` already and no part of this change): **in Moorooka the sharp model shows before
the swap.** `townModelPair` builds the sharp model "out of sight" by tagging `box.lastElementChild` after `lib.create` and setting
`visibility: hidden` on that. Moorooka's model appends two elements, its root (`div.inv-embed`, with the canvas) and then a
`p.inv-sharpening`, so the tag and the hiding land on the `p`, and the sharp model's canvas sits in view over the light one from its
first frame. So where the sharp model is swapped in, there is a stretch with none of what the page adds with `addParts` (the medians,
the corner, the bowls club and the rest), then the medians ragged (the copy shaped to the light model's ground, on the sharp ground),
then, once the swap ends and `swapped()` runs, right. Seen in headless Chrome with the swap held open for 45 s in a test copy of the
page, on this build and on `ffda7a8`; how long it lasts on a real computer was not measured. Logan's and Inverloch's models add no
second element. The swap is Explore's loading, so it is left for its own pull request and its own stick test.

Not done: the Bohain Street island's painted chevrons; the stretch south of the overpass; the far-off ground picture under the corner.

## Moorooka: Beaudesert Road's lines, where the photograph has them (24 December 2026)

Ash: "the road lines on beaudesert rd in moorooka prime feel a bit off, can you check them and fix if necessary?" The whole road (Ipswich Road to the overpass, 2.5 km) was photographed from above
in the model and set beside the 2022 aerial photograph straightened along the same line. What was off:

- **Scraps of give way line in the middle of the road** at the gaps in the median. The few metres of side street that cross from one carriageway to the other end on a main road, so the model gave them
  a give way line at each end.
- **The lane dashes:** 0.32 m wide beside 0.12 m turn lane lines, each laid straight along one piece of the map so they sat crooked on the bends, and missing at side streets where the real ones carry on. Slip lanes
  one lane wide had them too, at an angle to the road.
- **The striped median** had bars 1.3 m wide in near black and cream, like a zebra crossing. The real ones are 4 m, at 45 degrees, in two soft greys.
- **Turn arrows** were thin right angles. **Nothing at the lights:** no stop lines, no crossings.
- **The median's end near Dora Street** (station 1056) hooked across the road: too thin for the design step, which pushed it to the side. The real one runs on, narrow, to 1094.

Now all of that road's paint is drawn by the page, from `MOO_BEAU_MARKS`, and the model leaves its own off it (`window.anNoPaint`, asked by `moorooka-model.js` `?v=106`, patched by `tools/ground/moorooka_paint.py`).

- `tools/ground/beau_median/real.py` has what's in the photograph and at which station: arrows, turn lanes, gaps, stop lines, crossings, where the lane line is solid. `paint.py` (new) sets it out from the **model's**
  lanes, which are up to a metre from the photograph's, so the cars stay in them. To change it: edit `real.py`, then `mid.py`, `design.py` and `emit.py` as for the median. It needs no photograph unless you're reading one.
- `BEAU_PAINT` in `app.html` is each kind of line's width, dash and spacing (lane dashes 3 m every 12 m, 0.16 m wide; the short ones 1 m every 4 m). A dash is laid along the line, not off the end of one piece of it.
- A point's kind in `MOO_BEAU` has 4 added where there's no line along the median's east edge, 8 the west: beside a turn lane there isn't one.
- Southbound at Evans Road there are two through lanes and the turn lane beside the lane line, as there are in the photograph. The traffic uses the two it always has.

Not done: the line along the parking lane (the model's road is narrower than the real one there, and parked cars would stand on it); the curved dashes that guide a turn through a junction, and the words and coloured
patches on the road (50, school zone), anywhere but Durack Street (below); stop lines on Evans Road's own approaches (several one way pieces side by side). The beta page still has the old paint. Ipswich Road's gaps are made the same way
as this road's were, so they probably have the same scraps of give way line: not looked at. (They did. Gone since 26 December 2026, when the page took over that road's paint too.)

### Durack Street's lines, from this year's photographs (24 December 2026)

The section above was read off the 2022 aerial photograph, and later that day Ash said "ignore photos more than 1 yr old". So the junction with Durack Street (Pampas Street, on its east side) was checked
against three drone photographs in Moorooka Square's lease listing (files dated 28 September 2026; looked at and measured, not copied).

- **Beaudesert Road's own lines there haven't changed since 2022:** same lanes, arrows, stop lines and crossings. Ten points on the paint, found in each of two photographs, came out 0.1 to 1.5 m from the model's, most under 0.7.
  The rest of the road, further than the photographs reach, hasn't been checked against anything newer than 2022.
- **What was missing, and is in now** (`LEGS`, `LEG_CROSS`, `GUIDES` and `WORDS` in `real.py`; drawn as the rest is): Durack Street's left turn lane and its straight on or right lane, with arrows; its centre line, solid
  for 40 m; the crossings over Durack Street and Pampas Street; the red patch, edged in yellow, where you turn into each; the dashes that guide the four right turns; 50 on both southbound lanes.
- **Durack Street is 10 m wide in the model and about 12 or 13 in the photographs,** so the lanes are squeezed to fit round where the model's cars drive (2.35 m either side of the middle), and the parking bays' ticks
  along Moorooka Square are left out: there's no room for the bays.
- The model leaves its own dashes off both streets near the junction (`legs`, read by `anNoPaint`). Durack Street's stop line is in `LEGS` now, not found by rule.

## People off the traffic islands, spread out (22 November 2026)

Ash: "The people need new logic, the they are stuck on traffic islands all together near 6 Beaudesert". The shops' walk (a main road's
side with no footpath band) also put a walk on a divided road's inner side; where the median is wide (the planted island at the
Ipswich Road end) a piece of it survived, it was the first piece built at the start, and all 30 people were put on it at once.

`moorooka-model.js` `?v=60`, by `tools/walkers/footpath_net_patch2.py` (after `footpath_net_patch.py`):

- a piece with a road on its far side as well (looked for 2 to 10 m out, every 6 m along) is an island or median and is dropped, and
  so is any piece under about 10 m;
- people are only put on a piece that joins another footpath (or a dead-end street's, 40 m or more), at most one for each 25 m of it,
  so they appear round you over the first seconds and spread out; anyone left on a short piece joined to nothing is moved;
- a join round a wide corner can be up to 20 m across.

Measured (`t/walk.js`, six places, the network filling at a phone's speed): people with someone else within 3 m went from 67% to 10%,
and the median distance to the nearest other person from 1.7 m to 15.7 m; none on a road.

## Houses set on their slope, part 1 (22 November 2026)

Ash: "a lot of the houses are in the ground. If they are I want you to rebuild them in low res. To do this you'll need to use google maps
in addition to satitile. Once done you'll need to fix any paths, fences, trees and cars so that they make sense inside the app ... iterate
pushing 100 at a time. The idea here is to make the houses like the real thing but in low res."

**Why they were in the ground.** A building's floor is the ground at its middle, so on a slope the uphill walls stand in the dirt. Counted
the way the model draws them (`tools/houses/pick_sunk.py`): 2,028 houses have ground half a metre or more above their lowest floor with
windows (1,202 inside Moorooka), 813 by a metre or more. Lifting every house on to its highest ground was tried on 21 November and taken
back the same day (tall blank bases, huge stairs, doors in the air).

**What is done instead, per house.** Only the houses listed in `MOO_SET` (`app.html`) change. The model rebuilds each the way Brisbane's
hillside houses are built (`moorooka-model.js ?v=63` once merged with the balcony hook, patched by `tools/houses/set_on_slope.py`, which says how):

- the roof stays where the survey has it, the floor is one storey under the eave and never below the uphill ground;
- under the floor, down the slope: a closed-in lower level (masonry, small windows, a garage door where the ground plan's drive meets
  the house) when it stands 2.15 m or more out of the ground, otherwise stumps behind dark battens;
- the front door is at the floor with a landing and open-tread stairs: straight out for a rise up to 1.75 m, along the wall above
  that, and at the lower level when the floor is more than 3.1 m up; a concrete pad joins the foot of the stairs to where the path
  meets the house;
- the roof's form (hip, gable, flat or a low skillion) is the one seen on the Queensland 10 cm aerial photo, looked at house by house.

**Part 1:** the 100 most sunk houses inside Moorooka (1.65 to 3.56 m of wall in the ground). 99 have a closed-in lower level and one is
on stumps; 51 got stairs (21 straight, 30 along the wall), 17 a garage door; 9 have no wall facing a street and so no door, as before.
`tools/houses/clear_fronts.py` then moved 5 trees off the new stairs and pads and took out 1 parked car, 4 fence runs and 6 backyard
things that stood on them.

**Not from Street View yet.** No browser could be reached from the chat that did this (the desktop app's browser can't be added to a chat
already under way, and Chrome's extension wasn't connected), so wall colours, what is really under each house and where its stairs run
are by rule, not looked up. `MOO_SET` has a place for them (`{ w, b, e }`), and a house Street View shows differently can be corrected
there.

**Lag.** Download: about 2.5 KB more in `app.html`. Drawing: 5,446 more triangles for the 100 houses (0.4% of the suburb's 1.31 million
building triangles), in the building pieces that are already there, so no new draw calls; about 0.65 MB on the graphics card. Seen from
far off (the plain pieces) a rebuilt house is the same single ring of walls as before. All 2,028 done the same way would be about 8% more
building triangles.

**How to do the next 100:** `pick_sunk.py <repo> 100 picks.json` (it leaves out what is already in `MOO_SET`), look at each on the
aerial for its roof, `add_set.py app.html picks.json <roofs> "<note>"`, rebuild, save what `window.anSetRec` is told, then
`clear_fronts.py ... --write`.

### Part 2 of the houses set on their slope (22 November 2026)

- The next 100 inside Moorooka (1.37 to 1.65 m of wall in the ground), 200 so far; 1,828 left at half a metre or more (1,002 inside
  Moorooka). Same pipeline as part 1; roofs again from the aerial photo, house by house. Across the 200: 192 with a closed-in lower
  level and 8 on stumps, 119 with stairs (55 straight, 64 along the wall), 33 garage doors, 14 with no wall facing a street.
- `pick_sunk.py` only left out the first house on each line of `MOO_SET` as already done; it now leaves out all of them (found before
  anything was built from it).

## GPS: directions to an address (22 November 2026)

Ash: "Can you add a gps in the game to navigate to an address?"

- **Opening it:** the GPS button in the top row, by Time and Flood (I on a keyboard); it lights up while it's showing the way. (It was
  in Jump to until 22 November 2026, Ash: "Move gps out of jump to so users can find it more easily".) Type an address or a place. Moorooka and Logan look addresses up with
  the Queensland Government's address finder (`QldLocator` suggest, then `findAddressCandidates`); Inverloch uses OpenStreetMap's
  Nominatim, which has few house numbers there. Places on the map and street names (the middle of the street) are matched on the
  device too, so a street still comes up when the finder has nothing.
- **Places to go, before you type** (Ash, 23 November 2026: "On gps if I click it use a big model to show me suggested places I can
  travel to"): the GPS box opens big with a list, nearest first with how far: in Moorooka, Home (6 Beaudesert Road, Ash only), Places to eat (`MOO_FOOD`), Shops (`MOO_FRONTS`), On the map (Jump to's places) and, last, People to see (the locals you can talk to;
  Ash, 23 November 2026: "Move the people down in priority"); in Logan and
  Inverloch, the places on the map. Typing searches as before; clearing the box brings the list back.
- **Local first** (Ash, 23 November 2026: "With the gps try to prioritise moorooka address and places rather than everything"): the
  address finder is asked only for addresses inside the map (`searchExtent`, the streets' bounds, or 4 km round you before they're
  ready), so "12 Mayfield" no longer offers Nambour. In Moorooka the suggestions also take in the shopfronts in the model
  (`MOO_FRONTS`) and the places to eat (`MOO_FOOD`), by name or by what they are ("pizza", "bakery"), the same spot from two lists
  shown once. The GPS's map-to-latitude sum had its sign the wrong way round, which put Moorooka near Nambour and Inverloch in the
  tropics for the finder: fixed, so Inverloch's OpenStreetMap lookups find Inverloch again.
- **The route:** only streets you can drive on (Ash, 22 November 2026: "The gps goes through houses. Stick to the roads"): no
  footpaths or laneways between houses, bush tracks, or unnamed driveways and car park aisles (classes 0 to 3 and named class 4 in
  Moorooka and Inverloch; 0 to 4 and named 5 in Logan). Shortest way by Dijkstra. A street that stops short of another, or meets it
  between two of its points, is joined to the nearest point on that street's line within 12 m, or up to 25 m where the join is
  clear of buildings (`townStreetBlocks`); never further, so a dead end is never joined to the street behind the houses.
- **The ends:** the blue line starts on the street beside you and ends on the place's own street (the street named in the address,
  when it's within 150 m), at the point nearest the place. The red pin stands on the place itself, so no line crosses a yard.
- **Which side of the road** (Ash, 23 November 2026: "The gps navigates me often down the wrong side of the road"): the line runs
  down the left lane, not the middle of the street, as far left of the street's line as the traffic drives (`townLaneOf`, shared
  with the traffic: 1.75 m on a two-way street, the left lane of a one-way carriageway, a bit less on narrow streets; 1.9 m in Logan,
  which has no widths). Where a building's outline is mapped over the lane (Wall Street, Giardini Lane, Carson Street) the line eases
  back toward the middle, using the same building check as the joins. Getting in or out of a car works the route out again, since
  driving keeps to one-way carriageways and walking doesn't. Logan's map doesn't say which roads are one-way, so there a divided road's
  two halves both count as two-way.
- **The top on a phone** (Ash, 23 November 2026: "Lay out the top buttons a bit nicer", and "Move new into settings admin only"): under
  1000 px wide, even rows 46 px apart, everything 38 px tall on the 16 px edges: settings, share, mode and Jump to; the speed beside
  the street names, GPS and Flood; the upgrade badge and the red pointer (the doctor, a helicopter); then the GPS card as wide as the
  rows. Ash's yellow New button is gone from the top: Settings has "See what's new", which opens Jump to at the New list.
- **On a phone** (Ash, 23 November 2026: "Consider layout on iPhone"): under 1000 px wide the card (and the race card) sits below the
  upgrade badge and the New button instead of over them, and shows the address without its suburb so it fits.
- **The card:** the next turn ("Turn left onto Beaudesert Road"), how far to it and how far to go, and an arrow that points the way
  from where you're facing. Straight on to a street with no name says nothing. Off the route by 35 m for 1.5 s (once you've been on it) and it
  works the route out again. Within 15 m of the pin (or 12 m left on the route) it says you've arrived and clears the line.
- **Autodrive** (Ash, 23 November 2026: "When I type in the address allow standard or autodrive to drive me there automatically. Drive
  like a hoon to get there"): the GPS box has **You drive** and **Autodrive**, remembered for next time (`an3d-gps-how`). With
  Autodrive, if you're on foot it gets you into the nearest car within 300 m (else it says so and just shows the way), then the car
  drives itself along the blue line (`C.drivePath` in `townCar`, the same self-drive as click to drive and Drive for me) like a hoon:
  flat out to the car's own top speed, Boost down clear straights, braking late and hard (8.5 m/s every second) for each corner it
  sees up to 90 m ahead, a third of a second of handbrake to swing round sharp corners taken quick, and a skid to a stop at the end.
  The speed chip says "Autodrive". The Drive stick (or any driving key, the handbrake or Boost) takes the wheel back, and the line
  stays to follow; the Look stick doesn't. × on the card stops the GPS and the car. Once you've taken the wheel, an **Autodrive** button shows
  on the card (Ash, 23 November 2026: "With autodrive, if I take over manual control, show a btn to resume autodrive"): a tap and
  the car carries on along the line from where you are on it.
- **Arriving** (Ash, 23 November 2026: "allow an extra 20 second allowance before ending the gps"): the card says "You've arrived at
  ..." and counts down 20 seconds before the GPS clears; drive off more than 40 m in that time and it carries on showing the way.
  At the end of Autodrive the car, once stopped, turns round on the spot to face the place (`C.faceTo`; "face my destination even if
  it means rotating the car in an abnormal way"). The stick or a driving key calls the turn off. Off the line by 35 m, it works the way out again
  and carries on. In the tests: 771 m in 33 s and 2.3 km in 85 s in Moorooka, 951 m in 36 s in Inverloch, up to 118 km/h, never
  more than 2.4 m off the line once on it.
- **Lag:** the network is built once, the first time the GPS is opened. Each frame only looks along the next 80 points of the route,
  and the card is updated at most a few times a second. No fetching mid-game except the address lookups you type.
- **Code:** `townGps` in `app.html` (`T.gps`); can be turned off with `OFF` key `gps`.

## Driving without being a gamer: click to drive, and Drive for me (22 November 2026)

Ash: "How do pc controls work when driving using the google maps style atm. I'm trying to cater to both people used to pc games as well
as not", then "Give it a shot, don't change the normal keys", then "Try to make simple keys for people to be able to drive without being
a gamer. These keys just for google maps style. If the keys don't interfere with each other you can also put into the gamer mode".

With Google Maps controls, driving still needed W A S D or the arrows, and the tutorial that says "F, then E" is hidden for that style.
Now, in `app.html` (all three towns):

- **A click on a car in the map view gets you into it** (Google Maps controls, on a computer). The mouse turns to a hand over a car,
  with "Click to get in". A click, not a drag: under 6 px and under 0.8 s, timed by the events' own time stamps (a slow frame between
  press and release must not turn a click into a drag). `mapClick` beside the map view's gestures; `C.carNear` and `C.enterCar` in
  `townCar` (the app's own cars, the traffic, and the model's parked cars). You arrive seen from behind the car.
- **A click on the road while you're in a car and it drives there** (`C.clickDrive`, `C.driveTo`). A blue ring and pin mark the spot.
  From the map view, with your car waiting (F), a click anywhere sends it there. Where on the ground a click lands: `townClickAt`.
- **Driving with only the mouse** (Ash, 23 November 2026: "If on Google map controls. I want a person on desktop to be able to control a
  car using only the mouse"): in a car, Google Maps style, on a computer, **hold the left button** to drive and move the mouse left or
  right of where you pressed to steer (full lock at 160 px); **hold the right button** to brake, then reverse. It works the stick
  (`F.stick`), so it takes the wheel back from Drive for me and Autodrive like the stick does. A hold starts after 0.18 s or 6 px of
  movement, so a quick click still drives you to the spot. While driving this way the mouse doesn't look round (the view follows the
  car). Mouse events only (`F.mouseCar`, `mdGo`, `mdSteer`); touch is unchanged.
- **Drive for me (G)**: the car sets off along the street it is on and follows it; G again stops it. **< and >** ask for the next left
  and the next right. Three buttons under Get out carry the same keys with Google Maps controls (the mouse is free to click them
  there); with the gamer's controls the keys work too and are listed bottom left. G was free in a car (it is the possum's Plant only
  while you're the possum), and the comma and full stop keys did nothing.
- **How it drives.** The streets are the traffic's list (`T.roadsAll`: nothing is fetched). `autoNet` joins up the streets within 700 m
  into a network the first time (7 to 11 ms in the test browser), with loose street ends joined to the street they stop short of (within 8 m always; up to
  35 m only where the end points at what it would join and no building is between, which is how Logan's missing roundabouts are
  crossed). `autoRoute` is the shortest way through it (A*), one-way carriageways only the way they run unless there is no other way.
  It keeps to the same left lane as the traffic, slows for bends (down to 15 km/h), drives at up to 50 km/h and stops on the spot. A
  spot off the street (a car park) gets a last straight bit only if no building is in the way. Run into something, it backs off and
  tries again, four times, then hands the car back with a message.
- **Corners, roundabouts and dead ends** (`cruiseOn`): straight on is the street that bends least. A turn asked for is taken at the
  first corner with a street off to that side by 35 to 135 degrees, and a bend in the same street does not count. At a roundabout it
  looks right round for every exit first and leaves by the one that suits the way it came in. At a dead end it turns round. For the
  roundabouts, `townStreetData` now passes on the street list's roundabout flag (`ring`, the second flag bit: 13 in Moorooka, 7 in
  Inverloch, run one way the way their points go).
- **Nothing about the normal keys changes.** W A S D, the arrows, the scroll wheel, the stick, the handbrake and the Boost button take
  the car straight back. Shift alone does not (and does not boost while it drives itself), because < and > are often typed with Shift.
- **Not on a phone**: the buttons and the clicks are for a mouse, and no touch listener is added or changed.

Tested in headless Chrome at 1280 by 800, the game's own loop run on by hand: clicking a car from the map (and that a drag does not),
clicking the road 25, 45 and 90 m ahead (it stops within 2 to 3 m, the lane's width), trips of 300 to 800 m in Moorooka, Logan and
Inverloch with no sudden stops on the street, a Moorooka roundabout straight on, left and right, W and Space taking the car back,
Shift not, and G, < and > with both styles. The two-finger stick test from CLAUDE.md at phone size in all three towns, at the start
and after two minutes running. Other players were switched off for the later tests (`an3d-off`), after the first few runs joined the
live game as a player called Tester.

## A spot check of Moorooka: parked cars out in the lane (22 November 2026)

Ash: "Spot check for mistakes through the app with paths, roads, trees, houses. Fix what you find".

- **Looked at:** twelve streets spread across the model from 6.5 m up (a local build, 1280 x 800), and the other main roads (Ipswich,
  Fairfield, Evans and Tarragindi Roads, Muriel Avenue).
- **Counted from the town data:** every parked car against its nearest street, and every tree against every street.
  - Trees: none of the 27,833 stands on a street (more than 0.4 m inside its edge). Nothing to fix.
  - Parked cars: all 2,038 on a street are parallel to it, and nearly all stand 0.9 to 1.3 m in from its edge. **25 stood 1.85 to
    2.6 m in**, which is out in the traffic lane beside the centre line. That is the one mistake found.
- **Fixed:** `tools/ground/cars_kerb.py` moves each of those square across to 1.1 m from the street's edge when no other car is
  within 5.4 m of the spot (it tries 6 and 12 m either way along the street as well). 24 moved, by 1.5 m at most; one has a car
  beside it at the kerb and is left. Only `cars` in `town.json` changes (24 positions; no headings, colours or counts), and none of
  the 24 is named by its place in `edits.json` or `app.html`. `town.json` is fetched with no version on its address, so it can be ten
  minutes before a browser sees it.
- **Seen and not changed:** Evans Road has no centre line where it was looked at; Fairfield Road's two carriageways have no island
  between them; Ipswich Road's median is a plain strip of lawn with no turn lanes painted. Each is a road to do properly from the
  aerial photograph, as Beaudesert Road was. (Ipswich Road was done on 26 December 2026: see "Ipswich Road through the Magic Mile" below.)

## Moorooka's shops checked against Google Maps again (22 November 2026)

Ash: "look at the shops in moorooka. Check against google maps for accuracy and improve model using low res". 110 places that Google
Maps lists in Moorooka were looked up (the shopping strip address by address, then the Magic Mile, the servos, the workshops and the
back streets by kind) and each name compared with the names in `MOO_FRONTS`.

- **In the model already:** all but eight. The strip's shops, the two arcades' tenant boards, the shopping centre, the car yards and
  the workshops agree with Google Maps by name and address.
- **Changed** (words only, nothing drawn): the tobacconist at 173 is Cigar Heaven (its tag says so now; the sign still reads
  TOBACCONIST), and the Ranchhod Arcade's tag names K:B Barbershop and Anina Dubai as well.
- **On Google Maps and not in the model** (not added: each needs its wall worked out from the lot survey, which `tools/ground/shops.py`
  does with `shapely`, and that could not be installed in this session): Bugsy's Fish & Chips, 293 Beaudesert Road; Auto Masters,
  1115 Ipswich Road (the Starbucks address); Umdorman Cafe, 173 Beaudesert Road (which shopfront is not known); Dufanda, a barber in
  the arcade at 197.
- **Not settled:**
  - Yeshi Buna, 1/131 Beaudesert Road. Taken out on 21 November as closed for good. Google's places data still lists it (472 reviews,
    no opening hours), and a booking site shows hours for it. Left out; Ash would know.
  - The Cleo Collective is drawn at 2/116 from Ash's photos of the pharmacy row. Google Maps has "Cleo Hairdressing" at 49 Beaudesert
    Road (Colebrook Corner). Left where the photos have it.
  - "DINDER GIFTWARE" at 205 was read off Street View. Google Maps lists "Austra Giftware" at 5/207 and no Dinder Giftware. Left.

## Moorooka's traffic in the middle of its lane (22 November 2026)

Ash: "Improve how cars drive (left)". The cars that drive themselves (and the bus) are the page's (`townTraffic`): they follow a
street's line, set off to the left of it by `lane`. They were on the left, but too far over.

- **What was wrong.** `lane` was a quarter of the street's width whatever the street. On Beaudesert Road's 9.6 m carriageways that is
  2.4 m left of the dashed line, where the left lane's middle is 1.7 m: the cars ran with their left wheels in the parking lane, hard
  against the kerb at the wide junctions. On a two-way street with parking it put them along the parked cars.
- **Now** (`laneOf`): a car runs down the middle of its lane, where the model paints the lanes (3.4 m wide, counted the way the model
  counts them). On a one-way carriageway that is the left lane of its two or three (1.7 or 3.4 m left of its line), or down the line
  itself where there is one lane (the roundabouts and slip lanes). On a two-way street it is 1.75 m left of the centre line, or the
  middle of its half on a narrow one. A town whose streets have no widths (Logan) keeps what it had.
- **Corners.** A car's place across the road now moves over to the next street's lane at 1.5 m a second (`C.ln`); it used to jump
  across at the corner where the two streets' lanes differed.
- **Dead ends.** A car that reaches one with nobody within 150 m starts again somewhere else. Turning round there is a spin on the
  spot onto the other side of the street; it still does that when you are near or riding in it, so a car never vanishes in front of you.

Checked on a local build: each car photographed from behind on Beaudesert Road, round Mayfield Road and at two roundabouts; and 70
seconds of every car's position recorded four times a second (`left of its line` 1.70 m on the two-lane carriageways, 1.75 m on
two-way streets, 0 on single lanes; no jump from one sample to the next; none within 1.6 m of a parked car's middle, where one was
before). Not done: cars still turn across a divided road wherever the map joins the streets, and they do not use the turn lanes.

## Moorooka's drone waits inside number 6 (22 November 2026)

Ash: "move the drone into inside my house in moorooka". The drone and its remote were at a random spot on the grass (an oval, Stimpson
Park, the field off School Road).

- **Where they are now.** The drone sits on a rug in the front room of 6 Beaudesert Road. Its remote lies on the grass beside the front
  path (`TOWN_RIDES.moo.drone.at`), because you can't walk into the house: the model's houses are solid, with painted doors. Pick the
  remote up there and the view goes to the drone, from behind it, with the open front door ahead. Push forward and it flies out of the
  door, up over the landing's rail and out over the front lawn. It can fly back in through the door the same way.
- **The room** (`townRoom6`, `T.room6`): one small unlit part drawn inside the model's house, about 180 triangles: floorboards, walls,
  ceiling, the door and the two front windows painted as daylight, a rug, a couch and a television, a table and stools, a kitchen
  bench, Arlo's bed. It is made up: there are no photos of the inside. Its walls stand 0.62 m inside the lot survey's outline
  (`MOO_NO6.sixHouse`), because the model draws the house's walls 0.3 to 0.5 m inside that outline and the room showed through them
  at 0.14 m. The door (8.5 to 9.37 m along the front wall from its south end, 2.1 m high) and the floor (the eave less 2.75 m) were
  measured off the model's own front with marker lines.
- **How the drone is let through.** Everything else in Explore stands on `surf()`, which is the roof over a building. The drone asks
  `T.room6.floorAt(x, z, y)` first (`dsurf`): the floor under a point in the room, in the doorway or on the landing, null anywhere
  else or above the ceiling, so the roof is still a roof for the possum, the pigeon and a drone coming down on it. `ceilAt` keeps it
  under the ceiling and under the door's lintel. In line with the door the floor rises to the height of the rail by the time the
  drone is over it. The doorway is 0.2 m wider each side than the painted door, so it is not fiddly on a phone.
- **The view.** Indoors it stays in the room (`floorAt` of where the view would be), and comes right up behind the drone as the drone
  reaches the door (`near`), so the drone is not lost behind the wall on its way out. Once it is out, the view is kept out of the
  house too (`inHouse`).

Tested on a local build at desktop and phone sizes (`scripts`-style Playwright run: stand by the remote, pick it up, hold forward):
the drone goes from the rug out through the door without stopping, rises to 1.15 m over the landing and carries on over the lawn;
putting the remote down lands it where it is. Not done: you still can't walk into the house, and the other towns' drones are as
they were.

## Number 6's balcony concept, in Moorooka (22 November 2026)

Ash: "Merge the balcony concept into the moorooka game. Allow me to press a button on the house to change from how it is to the
balcony model. You'll need to merge the models a bit as neither are perfect."

- **The button:** a post by the foot of the front stairs with a big yellow button on it. You tap the button itself: an invisible
  spot over it (at least 48 px across) is there whenever you're within 30 m on foot, not driving or flying high, and a message says
  what it did. Each tap swaps between the balcony concept and the house as it is. The choice is kept on the device (`an3d-bal6`).
  (It began as a labelled pill over the roof, seen from 70 m. Ash, 22 November 2026: "Make the see the balcony a button in the
  actual game near the front stairs", then "Remove the label for the button".)
- **One house, both ways:** within 300 m, number 6 is drawn by the app (`townBalcony6` in `app.html`, numbers in `MOO_BAL6`), not
  by the model. The model's own house (and its lot's fences, which are in the same piece) is hidden through a hook added to
  `moorooka-model.js` (`?v=62`): the detailed houses' `cull` asks `window.anDetailOff(id)`. Further off, the model's own house shows.
- **What came from where:** the Moorooka model gives the position and size (the survey outline, walls 0.45 m in: about 9.4 by 12 m),
  the floor and eave heights, the roof (gable to the street, sloping to the back), the front (door, two hooded windows, the entrance
  landing, porch roof and stairs along the front wall) and the south side's windows. The balcony page (`balcony/src/main.js`) gives
  the weatherboards, the back and north walls' windows and doors (spread to fit the narrower house), solar on the back of the roof,
  the open slab under the back, and the whole balcony: the rear balcony, the hexagon covered deck with its table and fan, the
  landing, the new stairs down the side, glass balustrades, posts and roofs. The north fence is 4.5 m from the house, as Ash measured.
- **As it is:** the window where the French doors go (with its hood), and the existing steel stairs: a landing outside the back
  door, then down along the back wall towards the north, landing outside the pool fence. Where they run is a guess from the quote
  brief; worth checking against the real thing.
- **Walking:** the house floor, both landings, the decks and all three sets of stairs are surfaces. Explore's `ground` asks
  `T.bal6.top`, which only counts one within 0.8 m of your feet (so you walk under the decks, and up the stairs a step at a
  time). Up on them, `bsBlock` asks `T.bal6.block`, which stops you stepping off except by the stairs, a step back from the glass.
  Under a roof or a deck your eyes come down to fit (`T.bal6.eye`).
- **Lag and load:** nothing to download; built once when Moorooka opens, three sets of a few draw calls each, shown or hidden by
  moving them (no rebuilding mid-game).
- **Tested:** both versions from the back, side, front and the air; walking up the new stairs to the hexagon and into the
  balustrade; the two-finger stick test at phone size in all three towns, and again after two minutes; tapping the button on a phone.

## A race around Moorooka (22 November 2026)

Ash: "Add a race around moorooka, all players are teleported into a starting postion using all standard cars but keep their upgrades".

- **Starting one:** Jump to, then Race around Moorooka, then Start the race. Everyone in town at that moment is sent the start
  (`room.makeAction("race")`, message `["go", id, wait, ids, name]`); each one's place on the grid is their place in the sorted list.
- **The grid:** on Beaudesert Road's southbound carriageway just before the line (a little past Mayfield Road), two by two, 7 m
  between rows. `T.toStart` takes you out of whatever you're in (car, plane, possum, drone, a ride), out of Explore mode, onto your
  feet beside your place, then `T.car.grid` brings one of the model's ordinary parked cars to it and puts you in (never the golden
  car or a bus). Upgrades work as always: they belong to you, not the car. `T.car.wait` holds the car still until Go (looking round
  still works). The countdown is 9 s with others, 6 s on your own (a time trial).
- **The lap:** 4.4 km, south down Beaudesert Road, east along Evans Road, north up Tarragindi Road, west along Mayfield Road and back
  down Beaudesert Road to the line. It is the town's own street lines (`MOO_RACE` in `app.html`, made by `tools/race/course.py`:
  one-way carriageways only the way they run, main roads preferred), so nothing is fetched or worked out when a race starts. A
  yellow dashed line marks it, with a chequered strip and banner at the line.
- **Keeping it honest:** a checkpoint about every 120 m (36 of them), passed within 26 m, in order. Cut a corner and miss one and
  the card says so until you go back. Progress is the checkpoints passed plus how close you are to the next.
- **The card:** your place, the time and how far to go, with an arrow to the next checkpoint; × leaves the race. Each player sends
  where they're up to once a second (`["at", id, metres, finish time]`), so places update as you go. Anyone who never sends (an older
  copy of the app) drops off after 20 s. At the line: your place, your time, and the results so far, filling in as others finish.
- **Lag:** building the line and banner is one part of about 1,600 triangles, once, at the start; each frame does one distance check
  and the card at most five times a second.
- **Code:** `townRace` in `app.html` (`T.race`); `C.wait`, `C.out` and `C.grid` in `townCar`; `T.toStart` in the town's setup;
  `id` on `townRelay`; `myId`, `ids`, `nameOf` and `raceSend` on `townPeers`. Turn off with `OFF` key `race`.

## Evans Road and Fairfield Road: the painted middle (22 November 2026)

Ash: "polish up other streets but avoid using much memory or adding load time. Low res". The map has both roads as two carriageways,
and the model drew each as two strips of asphalt side by side with nothing between: one very wide bare road (Evans Road had no line on
it at all).

- **What is really there.** The aerial photograph was looked at before anything was drawn (an island was nearly put down the middle of
  both, as on Ipswich Road, and that would have been wrong). Fairfield Road is four lanes with a painted middle: two solid lines about
  3 m apart with turn arrows between them, and a small raised island here and there. Evans Road is four lanes with a narrow strip down
  the middle, raised in places.
- **What is drawn.** Two solid white lines down the middle of each (`MOO_CENTRE` in `app.html`: runs of x, z, h, the lines h either
  side of the middle: half of what is between the two strips of asphalt, 0.25 to 1.5 m). 3.2 km of road in 24 runs, 353 points, 6.5 KB.
  They are made by `tools/ground/medians/medians.py --paint` from `town.json`'s roads: one carriageway is walked every 5 m, the
  nearest point of the one going the other way gives the middle, and the lines stop near every place another street meets either
  carriageway and where the two are more than 7.5 m apart. (The same tool without `--paint` gives the runs an island would need.)
- **Cost.** They go in the same part as the medians. A stretch is drawn as one piece for as far as the ground runs straight under it
  (to 3 cm, up to 36 m), so it comes to about 800 triangles: the part is about 15,900 triangles on a phone (15,100 before) and still
  takes 30 to 40 ms to make on a slow test machine. Nothing new is downloaded.

Checked on a local build at desktop size (four stretches) and phone size (two). Not done: the turn arrows in Fairfield Road's painted
middle, its small raised islands, Evans Road's raised strip (it is drawn as paint), a lane line on Evans Road's carriageways (the
model has each as one 6 m lane, and the traffic drives down its middle), and the other roads the map has as two carriageways
(Fernvale, Sherwood, Toohey and Orange Grove Roads, Muriel Avenue, Fairlie Terrace, King Arthur Terrace, Tennyson Memorial Avenue,
and the parts of Ipswich Road with no median yet): each needs a look at the photograph first.

## The places Google Maps had and the model did not (22 November 2026)

Ash: "Add them" (the four from the shops check above). Each was looked into first, and they did not all turn out to be additions.

- **Bugsy's Fish & Chips, 293 Beaudesert Road.** Google Maps has it trading, and its place is inside the building on the corner of
  Keats Street that the model called Star Seafood (fish and chips; the name came from the map's older data). Google Maps has no Star
  Seafood. So it is taken as the same shop under its new name, and the front is renamed (its pole sign, its tag and Jump to), not a
  second fish and chip shop added to the same building. The sign keeps the old sign's blue and white: there is no photo of the new
  one. `MOO_FOOD` (the food list) still says Star Seafood. (The sign was on the wrong wall: put right the same day, see "The three
  places reviewed against Street View" below.)
- **Auto Masters, 1115 Ipswich Road.** It shares the address with Starbucks. Google Maps puts it 1.6 m outside the Starbucks
  building's other side, the one that faces Unwin Street, so it has a sign on that wall and a place in Jump to. This is the best that
  is known, not something seen: the 2022 aerial photograph shows the lot still empty, and its workshop may be a building of its own
  that the model has not got. (It is a building of its own, and the model had it: put right the same day, see "The three places reviewed
  against Street View" below.)
- **Dufanda, a barber in the Ranchhod Arcade (shop 19, 197).** On the arcade's tenant board with K:B Barbershop, which Google Maps
  has at the same shop, and in the arcade's tag. The board has ten lines now and its lettering is a fifth smaller to fit.
- **Umdorman Cafe, 173 Beaudesert Road: not added.** Must Do Brisbane's page for it (1/173, the same phone number as Google's
  listing) says it has permanently closed, and the Street View the row was drawn from has Habos Kitchen, JB Stevenson and the
  tobacconist at 173 and no Umdorman. Google's listing looks to be a leftover.

`tools/ground/shop_wall.py` finds a business's building and the wall that faces its street from `town.json` alone (numpy only; it
gives the same wall as the app has for Starbucks and for 104 Beaudesert Road). `tools/ground/shops.py` does it from the lot survey
and needs `shapely`.

### Street View for the houses set on their slope: started (22 November 2026)

Ash: "Stop no point without google images", then, with Chrome on his PC connected, "start with redo of the 100 you already do".

- Street View opens through Chrome with `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=<nearest point of the street>&heading=<towards the house>&fov=60`.
  Give it ten seconds: at five the picture is still black.
- 12 of part 1's 100 looked at so far; 7 could be read and are in `MOO_SET` (`tools/houses/streetview-part1.json`, written in by
  `tools/houses/apply_sv.py`): wall colour, the colour under the floor, closed in or on stumps, whether the front door is at the lower
  level, and whether there is a garage door (`moorooka-model.js ?v=64` reads `d` and `g`). The other 5 were behind trees, blurred by
  Google or did not draw. 88 of part 1 and all of part 2 are still by rule.
- `streetview-part1.json` lists the houses in the order they were picked (`order`), so the next chat carries on from the 13th.

## The three places reviewed against Street View (22 November 2026)

Ash: "Review those changes you just made. Make sure you use Google maps for images". The changes were the three places in "The
places Google Maps had and the model did not", which went in from Google Maps' pins and listings without a look at a photo. Street
View and the places' own photos on Google Maps (through Chrome) show two of the three were in the wrong spot.

- **Auto Masters was on the wrong building.** It is not in the Starbucks building. It is the bright yellow workshop north of the
  Starbucks car park, on Unwin Street, on the same lot (1115 Ipswich Road), next door to 21 Unwin Street (Street View, September
  2024). Google's pin for the business sits beside the Starbucks building, which is how the sign got there, and the 2022 aerial
  photograph could not show either building: the lot was still empty. The model had the workshop as a grey two-storey house shape
  with windows. Now `MOO_STYLE` makes it a flat-roofed yellow shed about 7 m high with no windows (kind 1), and three `MOO_FRONTS`
  records draw what its three walls show: the corner piece (the office's glass front under the big sign; the name tag and Jump to
  are here), the Unwin Street wall (one workshop bay under a flat awning, a sign by the corner) and the car park wall (two bays
  under an awning, a sign over them), all on a black base. The sign is yellow in a red frame with black letters, as it is. The red
  sign is gone from the Starbucks building.
- **Bugsy's sign was on the wrong wall.** The shop is the end of its building that faces Beaudesert Road, at the corner of Keats
  Street: an open front under a blue awning on blue posts with QUALITY SEAFOOD along its edge, and the name on a blue sign standing
  on the roof (Google Maps' photo of the shop; Street View, October 2024, has the same blue signs reading The Boatshed, and May
  2024 has Star Seafood's red ones. Google Maps marks both of those permanently closed and has Bugsy's trading, so the new name was
  right). The sign was on a pole half way along the Keats Street wall, which is the side of the house behind the shop (137 Keats
  Street): that wall keeps its red roller door and has no sign now. The blue is the photo's. `MOO_FOOD` says Bugsy's Fish & Chips
  too now.
- **The arcade's barbers: right as they were.** Google Maps has K:B Barbershop and Dufanda both at shop 19, 197 Beaudesert Road,
  both trading, with different phone numbers, so both stay on the tenant board. The Kingz Barbershop A-frame outside the arcade in
  Street View (October 2024) points across the road: Kingz is at 180, where the model has it.

New in the drawing for these (plain shapes in the one piece, bar each sign's own small picture): `frame` on a sign (a border of
another colour), `awnings` (a flat awning out from a wall, no posts), `skirt` (a band of another colour along the foot of a wall),
`t` on a verandah's sign (other words on it than the shop's name), and a wall record with no name at all (`shops: [{ w }]` with
`noBoard`: only its doors are drawn). Five small sign pictures replace two, about half a megabyte more memory and 4 KB more to
download.

Not done: the ground round the workshop and Starbucks is still the 2022 photograph's empty lot (grass, and the old fence between
the two) where there is now one sealed car park, and Starbucks' wall on that side is plain where Street View has its glass front
and a roundel.

The lesson: a map pin says which lot a business is on, not which building or which wall. Look at Street View before a sign goes on
a wall.

Checked: built; the three towns' scripts parse; the workshop, the Starbucks wall, the shop, the Keats Street wall and the arcade
looked at in headless Chrome at 1280 x 800 and at phone size (390 x 844), against the Street View pictures; one name tag each for
Auto Masters and Bugsy's; the two-finger stick test in all three towns, before and after a two-minute run.

## The Beaudesert Road strip and the main roads against Street View (23 November 2026)

Ash, with a picture of the strip from above: "Do the businesses along here and the other ones using Google maps from my pc. Lowish
to moderate res don't make app laggy".

How it was done (Chrome on Ash's PC): a Street View panorama every 15 m along each carriageway of Beaudesert Road from the Willow
(215) to inline physio (101), looking at the near side, 61 views, and the model rendered from the same 61 spots to set beside
them. Street View is October 2024 from the west carriageway and September 2025 from the east one, so what trades there now came
from Google Maps: its labels on the map at its closest zoom, and the listing of every business the two disagreed about. Then one
Street View look at each of 54 more businesses: most of those on Ipswich Road and the rest of Beaudesert Road, and a first few
on the back streets.

On the strip, west side, south to north:

- **207**: the south half is the Willow's gaming room under its black fascia, with no shop sign. The kebab shop is the north
  half, under a yellow sign. Google Maps lists it as Cha Charcoal Grill and shows the Istanbul Kebabs sign: the sign carries
  both. (It was one green sign across the lot, with the Willow's "$20 main meals" under the name.)
- **205**: the barber's sign is black (it was dark red); Ariana's is red with "bakery, fresh hot bread" (it was cream).
- **193**: two fronts under one awning, Roo Kitchen & Bar and H24 Gym (2/193, new). It was one sign high on a blank wall.
- **173-175**: the street signs are Way Future and Red Sea Grocery, then the tobacconist and Habos Kitchen. JB Stevenson & Co,
  which the model had on the first sign, is still listed at 173 but has no sign on the street.
- **145-147**: Culture Cuts, the second barber, north of the arcade's door (5/147).
- **143**: Clear Radiology's sign is navy with white letters (it was white with teal).

East side, south to north:

- **204 (the Hughes Centre)**: the shops are in the order they stand: Ho Choi at the corner end, then the barber, Baba Burger,
  Zeitoon, Maywand, a plain front and the laundromat. Ho Choi was fourth. The plain front was Kabul Bazar, whose sign is still up
  in Street View and which Google Maps has closed for good. The building is white render, not salmon.
- **182**: QML Pathology, new, in the cream corner building north of Mayfield Road, and Rooka Acai's sign round the corner is
  dark with "acai, coffee, juice" (it was purple).
- **166-168**: Skye Therapy's sign beside the chiropractor's (it is upstairs, its sign is on the awning).
- **160**: King of Hong Kong's sign is cream with red letters. **152**: the halal butcher's is yellow with red letters.

Away from the strip:

- **1029 Ipswich Road is a Liberty**, not a Reddy Express: Google Maps has the Shell there closed for good and Liberty Oil
  Moorooka trading, and Street View (September 2025) has Liberty's canopy and flags. The shop is Time Saver; Subway and Gloria
  Jean's are as they were.
- **1071 Ipswich Road**: the signs say Isuzu UTE (it read Moorooka Motor Group). **1095**: The Woodworkers' sign is dark green
  and gold.

Right as they were, and left: the Willow, the arcade, the post office and Domino's, the Woolworths centre's names (Nando's has
closed for good, so it is not added), Moorooka Central, the pharmacy centre, the houses that are businesses at the north end, and
on the main roads National Storage, Oliver's, the water ski shop, Dom's, Pro Honda, City Hire, TeamMoto, Tyrepower, Fourby's,
Pedders, the Hyundai, Suzuki and Nissan yards, Pearl Energy, Red Rooster, the BPs, the Ampol, the foodstore, Payless Tyres, Future
Auto, Advance Mechanical, Melody Massage, Saigon Flavour (the Grumpy Duck sign in Street View is of a closed business), the vet and
Bauer's on Fegen Drive.

Not done: the vacant front at 185-191 and the ochre building beside the Moorooka Mall have no sign in the model or on the street
worth drawing; Franco's Hair (183, on Moorvale Lane) is not in; the Woolworths centre is still a row of signs where the real one
is one curved fascia; most of the back streets' workshops (about 60; the 15 looked at mostly showed a shed from the road and
settled nothing) and the businesses in Salisbury, Rocklea, Yeerongpilly and Annerley (about 90) have not been looked at.

Cost, measured in headless Chrome with the whole strip in view, before and after: 15 more small pictures (688, was 673; five signs
and ten shopfronts), 1.25 MB more picture memory (207.1 MB, was 205.8), triangles up 0.15% (1.971 million, was 1.968). Nothing new
runs per frame: every change is a record, drawn once when the shops are built. The page is 2.4 KB bigger.

The lessons: the two carriageways' panoramas are a year apart, so look from both. A sign in Street View can be a closed
business's: Google Maps' listing settles who trades there. And splitting one long front into several lets each sit at its own
ground level on a sloping street, which uncovers the model's own awning behind: give the building `noShop`.

Checked: built; the three towns' scripts parse; the changed stretches rendered at 1280 x 800 and set beside the Street View
pictures; the two-finger stick test in all three towns, before and after a two-minute run.

## Moorooka: Rooka Acai done up (23 November 2026)

Ash: "Go to more effort on Rooka Acai. Moderately low res but a little more. Use Ash PC for Google images. In Moorooka Explore."

Looked up on Google from Ash's PC: Must Do Brisbane's photos (December 2025) and the Google Maps ones (June 2025). Street View's latest at
the corner (May 2024) is from before the shop opened, when the unit was boarded up under a red awning; the "dark sign with acai,
coffee, juice" noted on 19 November isn't in any of the newer photos, so the front follows them.

- **A new front kind, `cafe`** (`townShops`), used only for Rooka Acai (`MOO_FRONTS`, `1/186 Beaudesert Road`): a deep awning with a
  white panelled soffit and downlights (a picture, not lit by the sun, so it stays white in the shade and glows at night), a grey fascia
  round it with the white ROOKA ACAI sign in plum slab-serif letters, white rendered piers standing proud of the wall, a wall bay with
  two dark screens and a pink OPEN 12PM - 12AM sign, and the open front: one picture of the shop inside (beige walls, the green wall
  with red flowers over a timber bench and orange cushions, vines hanging from a dark ceiling, the menu board in pink tinsel, the white
  fluted counter with its timber top, tinsel, glass case, sauces, coffee machine, cups and grinder, someone serving in a cap) with
  the neon on a clear picture over it ("We make it, you take it" and the round logo). Under the awning: the white blade sign, read from
  both ways, three round timber tables on black stands with two black slatted chairs each, and two black wheelie bins.
- The building's `MOO_STYLE` entry has `noShop` (the model's own red awning showed through) and is off-white now. The front and the shop
  picture stand 10 cm out from the wall: the model's own windows on that wall showed through.
- **Lag:** about 1,500 more triangles in the one coloured piece, and six small pictures (the shop and its neon at 64 px a metre, about
  300 x 174 each; the soffit, the two signs and the OPEN sign smaller), about 0.6 MB on the graphics card and six more draw calls, close
  to where there was one. Nothing to download.

## Number 6's balcony: the palm and number 10's stairs (23 November 2026)

Ash: "Remove the tree that goes through my balcony concept and the stairs that go through the fence from the neighbours house".

- **The palm** (one of the model's trees, at -234.75, -998.5 on number 6's north side) stood up through the balcony and the hexagon's
  roof. It is hidden while the balcony concept shows and back for the house as it is (`MOO_BAL6.balTrees`, `T.hideTrees`, added to the
  trees `setRemoved` is given).
- **Number 10's back stairs** (the model's detailed house next door, `near-6-1rp130916`) ran down through the paling fence into number
  6's yard. A new hook, `window.anDetailStairs(id, "back")`, lets the app say no; the model then leaves the stairs off and closes the
  back landing with a rail (`moorooka-model.js` and `-am.js`, `?v=66`, in the detailed house builder `vu`). When the model is rebuilt
  from ai-forge, make the same change in its detailed-house code.
- Nothing more to download or draw.

## GPS: Autodrive when you're driving yourself, and clearing 5 s after arriving (23 November 2026)

- Ash: "If I'm on manual for my drive. Still show the ability to autodrive". The Autodrive button on the GPS card now shows whenever
  you're in a car driving yourself along a route, not only after taking the wheel back from Autodrive (it was hidden on a "You drive"
  route). Its label says "Autodrive" or, if Autodrive had it before, "Resume Autodrive". Hidden once you've arrived.
- Ash: "If the gps finishes at its destination, finish it up in 5 seconds". The card says you've arrived and clears after 5 s (it was
  20 s). Driving more than 40 m away in that time still carries on showing the way.
- Tested in headless Chrome: in a car on a "You drive" route the button shows and hands over to Autodrive; arriving clears the GPS
  after 4.9 s.

## Sharper shadows up close (23 November 2026)

Ash, on his iPhone: "See the issue with the pixelated wall here. Fix this and look for same issue on other buildings". The stepped band
under a roof edge was the sun's shadow drawn too coarsely: on foot the shadow map (2048 pixels) covered 280 m, about 14 cm a pixel,
so from a few metres away each step was 30 to 60 screen pixels tall, on every building. Patched in all three bundles
(`moorooka-model.js?v=93` and the beta page's `moorooka-model-am.js`, `logan/logan-model.js?v=45`, `inverloch-model.js?v=23`; ai-forge's atmosphere `aimShadow` should get the
same when the models are next built):

- The smallest shadow area is 180 m across, not 280 (`clamp(e*.7, 90, 2400)`), and on foot in Moorooka and Inverloch it's aimed 40 m
  ahead, not 60 (`40+c*3`): about 9 cm a pixel. High views and flying are as before. Logan aims 60 m ahead, as it did.
- The sun's shadow is softened a little (`shadow.radius = 1.5`; three.js r187's PCF filter, five samples): the steps blend into a soft
  edge. 3 was tried and left a speckled grain along edges.
- Shadows now end about 130 m ahead of you on foot (205 m before).

## Mail: the green envelope, and Ash's letterbox (23 November 2026)

Ash: "Can you improve how the post office works particularly around receiving mail. Show a green icon there if I have new mail. Allow
me to also read mail at my letterbox at 6 Beaudesert." In `app.html` (`townMail`, `MOO_LOCALS`, `townLocals`):

- While a letter to you is unread, the postie at the Moorooka Post Office has a green envelope mark over his head (the locals' green
  mark, with an envelope instead of the "!"), seen from up to 220 m. For Ash, so does his letterbox at number 6.
- **The letterbox opens on a tap only** (Ash, 23 November 2026: "I only want the letterbox to come up if I tap on it. ATM comes up
  too easily"): walking past does nothing. Its label (Ash only, within 60 m) is a button, a small round 📬 icon (28 px; "Make your letterbox way smaller") sitting on the pier's street face at the slot,
  1.3 m up, with the green envelope just over the pier's cap when there's mail ("Move that icon much closer to the real mailbox"): a tap within 25 m opens
  it (further off it says to walk closer). A click, no touch listeners, and the icon hides while it would overlap a stick (with 16 px to
  spare; the sticks' boxes looked up twice a second). (`tap: true` in `MOO_LOCALS`.)
- **Number 6's letterbox** is a walk-up spot on the footpath in front of its pier (`letterbox` in `MOO_LOCALS`, nobody drawn, 2.3 m). For
  Ash it shows his letters, the new ones highlighted, and marks them read; anyone else is told it's number 6's and their letters are
  at the post office. Writing a letter is still at the post office.
- A letter that comes in while you play says who it's from and where it's waiting, and stays unread (so the mark shows) until you
  open it at the post office or the letterbox. Before, it showed the letter in a toast and marked it read.

## Race invites (23 November 2026)

Ash: "If I click race first show a thing where I can invite someone to join the race. If I share with this link I want them to spawn
ready to race." In `townRace` (`app.html`):

- The race panel (Jump to > Race around Moorooka) has **Invite someone to race** above Start: a phone's share sheet, or the link copied,
  `.../moorooka/explore/?race=1&from=<your name>`. The line about who's here updates every 1.5 s while the panel's open, so you can
  see them arrive before you press Start (Start takes everyone here onto the grid, as before).
- Opening the link: once the town's ready, you're put in a standard car at the start line (a place on the grid behind the front row,
  `R.arrive`), told who invited you, and the race panel opens. The `race` and `from` bits come off the address so a reload doesn't do it
  again.

## The scroll wheel sprints with simple controls (23 November 2026)

Ash: "On pc with simple controls if I use the scroll wheel I want it to auto sprint to move faster as if I was using shift." With
simple or mixed controls on a computer, each notch of the wheel while walking steps you along at sprint speed (1.5 times, as Shift
does after Pandy's lime cordial; `F.wheelRun`, for the 0.3 s each notch holds W or S). Gamer controls are as before. Shift on its own
still only sprints with the cordial.


## The race through the back streets, with gates; Unstick on a phone (23 November 2026)

Ash: "With the race navigate a bit more through the polished parts and backstreets of moorooka. Put in clear check marker spots
frequently. With unstuck some users on phone are struggling to press it. Not sure why."

- **The lap** (`MOO_RACE`, worked out by `tools/race/course.py`, which says how): 2.8 km, from the same start and line on Beaudesert
  Road, down past the school to Sherley Street, east through Blomfield, Southwell, Medina, Bracken and Corsica Streets, across Mayfield
  Road and up Weir Street, along Koala Road past the bowls club, down Homestead Street and back west along Goodwin Terrace, Giardini
  Lane and Wall Street to Mayfield Road. Each leg by the shortest way on one-way carriageways, side streets no dearer than main roads.
  It was 4.4 km of main roads (Beaudesert, Evans, Tarragindi and Mayfield Roads). It crosses itself once, where Goodwin Terrace meets
  Weir Street; the checkpoints are taken in order, so that's fine.
- **Checkpoints** every 60 m or so (were 120): 45 gates, each two posts striped black and yellow, a chequered banner across the road at
  3.7 m and a yellow and black band on the road (about 7,000 triangles, all in the one piece with the yellow line). The next one has a
  big yellow diamond turning over it, not lit by the sun, so it shows in shade and at night, bigger the further off it is.
- **Unstick** now goes on the finger that touches it (`pointerdown`), not on the click after. A phone sends no click while another finger
  is down, and the other thumb is usually on the drive stick; Boost and the handbrake already worked this way. It's bigger too (52 px
  tall, at least 112 px wide) and over the other buttons (`z-index` 6). `T.car.unTest()` shows it as if stuck, for tests.
- Tested in headless Chrome: a time trial at desktop and phone sizes (gates, marker, card); on a phone with a thumb held on the drive
  stick, a tap on Unstick fires it and the stick holds.

## Jump to: GPS and the race on top; Admin in Settings (23 November 2026)

Ash: "Move the race to the top of jump as well as gps. Seperate the admin stuff out of jump and add to an admin spot in settings."
Jump to now starts with **GPS** (opens the GPS box) and **Race around Moorooka**, then players in town, then the places. The Ash-only
things are no longer in Jump to: Settings has **Admin (just you)** with the golden car, plane and helicopters (numbered when there are
two) and **New to check** folded up (`T.adminJumps`, `adminSec`).

## Memory: less of it, and a way to see it (23 November 2026, on a test branch)

Ash: "Help me keep track of memory. Where is memory currently used estimate", then "Do Skip the weather scene ... do not commit to main,
branch and let me test" and "Do the other updates in the test branch". Measured at iPhone size (JavaScript heap after loading):
Moorooka 545 MB to 333 MB; Inverloch's graphics memory 287 MB to 213 MB.

- **No weather scene behind Moorooka and Logan.** This site has no news or weather, so Inverloch's town centre (the weather's view of
  the Rotary clock) isn't built when another town opens (`NO_NEWS && BS.exploreOnly !== "inv"` round its block in `bsBuild`). bsLite
  used to hide it after, but its lists stayed in memory: about 50 MB.
- **Moorooka's detailed houses on demand** (`moorooka-model.js?v=93`, patched in the bundle; ai-forge's `Z_` should get the same). Each
  420 m block had its detailed houses built at load, about 180 MB, though only the blocks within 380 m of you are ever drawn (and only
  then let go of by `anFreeCpu`). Now only the plain houses are built at load, plus the detailed ones near where you start; the next
  block's are built when you're within 630 m of it, 24 houses a frame, and its plain houses stand in until they're ready.
- **Inverloch's ground photo half size on phones** (`ground-2k.webp`, 2048 by 1760, picked by `anSmallGround` as Moorooka's and
  Logan's are; `inverloch-model.js?v=23`, patched in the bundle): about 74 MB less on the graphics card.
- **Settings > Admin shows the memory**: the JavaScript heap where the browser reports it (Chrome and Edge; iPhone Safari doesn't),
  and the device's memory. No browser reports graphics memory.

### Smoother first seconds (23 November 2026)

Ash, on his iPhone with the beta: "The app Loads faster but stutters like crazy for the first 5 secs or so." Building the detailed
houses ahead of you ran 24 houses a frame from the first frame, and each block's mesh was put together on the same frame as its
last houses. Now (moorooka-model.js ?v=69, patched in the bundle) the blocks you start in are still built while the loading screen
shows; the building ahead waits 3 s, takes at most 2.5 ms a frame, skips frames that already ran slow (it still runs every 8th),
and puts a block's mesh together on a frame of its own. In a test walking north at 30 m/s, the frames over 8 ms of house building
after loading went from 9 (up to 42 ms) to 1 (14 ms).


## The Vanilla Lab redone as the dessert trailer it is (23 November 2026)

Ash: "Redo the vanilla lab in moorooka. This isn't accurate. Use satitile to make lowish res thing here but true to the area. Use images
to display mockup of real businesses."

- **What it really is.** Not a cafe in the charcoal building: a dessert trailer at 49 Beaudesert Road, open Tuesday to Sunday from
  6:30 pm till about midnight (its Facebook and TikTok posts, January 2026: Greek doughnuts, churros, soft serve, sundaes, Dubai cups;
  "a cute spot that you can sit"). Its colours from its posts: vanilla, chocolate brown and mint, desserts in pink gingham boats.
- **Where.** 49 Beaudesert Road (lot 1 RP164281, the Queensland address register) is both buildings south of Wharton Street: the
  charcoal one and Colebrook Corner, with a 5 m gap between them (the 2021 sale photos on Domain show the two freestanding buildings).
  The Esri satellite (Vantor, 17 November 2025, newer than the Queensland 2022 photo the ground is drawn from) has a trailer-sized brown
  shape in that gap, a timber deck at its footpath end, and the yard behind paved with cars on it.
- **The model** (`MOO_FRONTS`, new kind `truck`, a and b across the gap at the footpath): a vanilla trailer side on to the street with
  a chocolate skirt and mint trim, its hatch open under a propped-up flap (the picture through it: the menu, the soft serve machine,
  doughnuts in gingham, someone serving), its name on a board on the roof and across the back, a timber deck with two picnic tables
  and pot plants, festoon lights across between the walls, an A-frame menu on the footpath, and the yard behind paved over the old
  lawn. Four small pictures and one piece of lights; the hatch, name and lights are lit, as it trades at night.
- The charcoal building keeps its front but loses the Vanilla Lab's sign (no names: its tenants aren't known well enough), its note
  says two storeys, not three; Colebrook Corner's tenant board moved onto its own front, out of the gap; Food in the area lists the
  Vanilla Lab as ice cream (dessert trailer) with its hours, eat in and takeaway.
- **Not known:** which way its hatch faces and its exact colours: no photo of the trailer itself was found (Street View predates it).
  A photo from Ash would settle both.

### Colebrook Corner either side of the Vanilla Lab (23 November 2026)

Ash: "Can you fix the businesses either side of the vanilla lab cart. Use google maps". From Street View (September 2026 and April 2024)
and Google Maps: both buildings are Colebrook Corner, 49 Beaudesert Road. The charcoal one, south of the gap, now carries its real signs:
on the fascia Cleo Hairdressing, Gold Saint Beauty (Shop 2/49), a small COLEBROOK CORNER sign and Fat Wombat Gallery; along its top six
boards (cleo, LA Lips, Fat Wombat Gallery, urban, KILR Studios, Moorooka Tobacco & Gifts). The white weatherboard one on the Colebrook
Avenue corner is a verandah on white posts with posters in the windows, COLEBROOK CORNER and Kip McGrath (8a/49) high on its parapet.
Gold Saint Beauty, Cleo and Kooperativ Hair were wrongly on the white building, with a tenants' board in front that isn't there. Both
buildings are raised to two storeys (MOO_STYLE eave). Not done: the verandah wrapping round onto Colebrook Avenue, the small white sign
left of COLEBROOK CORNER (unreadable), and Kooperativ Hair (on Google Maps at 49 but no sign seen).

### The race in three legs, with power-ups (23 November 2026)

Ash: "Make the car part about 50% shorter. After completing the car part add in plane and raccoon sections", "power ups on the road that
interact with other players like a red shell or star, the losing player should get better power ups", "Add lots of player interactions
that aren't annoying but tell me about how my opponents are going", "At the start I want players be able to choose 4 car types", "I want
to be able to handicap players ... 5% ... 7% ... 2% per factor. Up to 8 factors", and "There's a few too many checkpoints now make them
about 1/3 as many, make them a bit less ugly and make the arrow towards them a bit more obvious. Dont put checkpoints right next to
turns", "Move the time trial thing to smaller and to the right of launch control".

- Legs (`townRace`): the car to about halfway (gates about every 180 m, each moved to the straightest road within 60 m), then the plane
  through 8 rings 27 to 45 m up over the rest of the lap (a missed ring counts with 2 s added; each ring hit gives a short boost), then
  the last 280 m as the possum to the line. The changes of ride are `T.car.raceSwap("plane"|"possum", ...)`; the roofs, trees and possum
  load on the grid (`racePrep`), not mid-race. The sky rings quest doesn't start mid-race.
- Cars: Rocket (Turbo), Launcher (Launch control), Nitro (Bigger nitro tank), Grip (Sports tyres), picked in the start panel or on the
  grid, for the race only (`BS.raceRide` stands in for the mechanic's upgrade in `townPerkRide`; top speed through `T.car.spdK`).
- Handicaps: set by whoever starts it, sent in the "go" message; each step 5% off top speed (car, plane, possum), 7% off acceleration,
  2% off turning.
- Power-ups: rows of three coloured boxes every 230 m on the car's leg and one on the possum's. What you get depends on your place
  (`RACE_ODDS`): Turbo, Golden star, Swooping magpie (the racer just ahead spins out), Bin chicken (whoever's first), Storm cloud
  (everyone ahead slowed 5 s), Banana peel, Shortcut (150 m on). Use with the round button over Boost, or X. Messages: "fx", "hit",
  "peel", "peeloff"; "at" now carries the leg.
- News under the card, one line at a time: places changing, the gap to the nearest racer every 22 s, the others' legs, power-ups, who's
  near the line, who finished.
- The card is smaller and sits right of the upgrade chip on a phone; the way to go is a big arrow tilted into the view with the
  distance under it (and climb or dive for the rings).

### Race tweaks and mouse-only riding (23 November 2026)

- The arrow is a plain arrow with a shaft, tilted less. The card's power-up button sits by Boost on a computer, with X on it.
- Mid-race you can't get out, Jump, use the GPS or Explore mode (`body.bsracing`; `T.race.locked()`); × on the card leaves the race.
- Only the host starts it: whoever has the race panel open says so every 2 s ("host"); anyone else, or anyone who came by an invite,
  sees who's hosting and picks a car while they wait. Two at once: the lower id hosts.
- The end of each leg says so ("Car leg done! Next: the plane ..."), and the change of ride comes 1.4 s later, the car held still.
- Gates: a white flag pole each side with a yellow pennant, and yellow chevrons on the road; no bar across. A ding at each one.
- Handicap turning: 1% a step (was 2%). The upgrade chip goes down a row mid-race on a phone. The possum turns 20% slower; the pigeon
  dives 30% faster.
- Google Maps controls on a computer, mouse only (`F.mouseRide`): the car, the plane and the possum steer by where the mouse is across the
  screen from the middle. Car: left button go, right brake and reverse. Plane: left power, right slow down, mouse above or below the
  middle climbs or dives (even with no button down). Possum: left runs, right jumps.

### Houses dropped again far away (23 November 2026)

Ash, flying the plane in the race: "Browser reclaimed graphics" (the browser took back the graphics memory). The detailed houses built as
you near each block stayed built, so flying across Moorooka built them all again (about 180 MB). Now (moorooka-model.js ?v=70) a block's
detailed houses are dropped once you're 650 m past where they show, and built again if you come back.

### A new lap, and stronger help for those behind (23 November 2026)

- The lap (`MOO_RACE`, tools/race/course.py): 2.8 km from the line on Beaudesert Road's northbound carriageway by the shops, straight up
  Beaudesert Road past number 6 to Ipswich Road, right along Ipswich Road and Longueval Street, down Dickebusch and Mathilda Streets,
  across to Weir Street by Wharton Street and Vendale Avenue, back along Goodwin Terrace, Giardini Lane and Wall Street, and round by
  Mayfield Road to the line (Ash: "start down Beaudesert rd from the shops past 6 Beaudesert Rd, then turn right, then turn around those
  streets. The start will be easy and straight"). The car's leg is the straight run north and the first of the back streets.
- Golden star: 80% more speed and 40% sharper steering for 7 s (car and plane), nothing can touch you. Autodrive (new): the car drives
  itself along the course for 10 s, a quarter faster, then hands back; steer to take over. Those near the back get them most (`RACE_ODDS`).
- Turbo, Golden star, Autodrive and Shortcut go off as soon as you pick them up; the magpie, the bin chicken, the storm cloud and the peel
  wait for you to use them ("Nothing aggressive should be automatic").
- The countdown beeps for 3, 2, 1 and a higher one for Go; the car picker goes at 3. The plain possum has no Boost (the golden one keeps
  it). Share no longer offers "Text message" (it didn't work on Ash's iPhone; More options has Messages).

### Houses built at load again (23 November 2026)

Ash, on his iPhone: "Joystick bug back" and "App feels a bit laggy". Following the rule (revert the latest change to Explore's loading
first): building each block's detailed houses mid-game (?v=68 to ?v=70) is undone, and they're built at load again as before
(moorooka-model.js ?v=71 is ?v=67's bundle). Mid-game building was heavy main-thread work while you play, which is the known way the
stick drops on an iPhone, and dropping them far away (?v=70) made it happen again each time you came back. The other memory savings
(no weather town centre on Moorooka and Logan, the half-size Inverloch ground on phones) stay.

### Race polish (23 November 2026, late)

Ash: "Hide street signs and flood during race", "Time trial is over the top of much sharper turns", "Find another way to do up and down in
a plane", "Make the end of a section more clear. Like car race part over", "Polish the race overall", "Try to make the arrow show
elevation", "Possum leg too short".
- Mid-race the street names go off (back after) and the names, tide and flood buttons hide. The upgrade chip goes down a row whenever the
  race card shows, finished or not.
- The plane on a phone: the left stick's up and down climb and dive in the air, with the power kept on; on the ground up is power and it
  lifts off once it's fast. The Climb and Dive buttons are gone for the plane (the helicopter keeps them; `body.bsheli`).
- The end of each leg: a yellow banner right across the screen ("Car part over! Next up: the plane ..."), a fanfare, and 2.2 s before
  the change of ride. The card shows the three legs, ticked as you finish them.
- The arrow rises and stands up for a ring above you, drops and lies down for one below, with how many metres up or down.
- The possum's leg is 600 m (was 280), with two gates and two rows of boxes. The plane's leg is shorter for it.
- At the finish: a banner, a fanfare, your best time on this lap kept on the device ("a new personal best!"), medals in the results, and
  Race again.


### The race, third version: car, possum house, possum, plane (24 November 2026)

Ash: "In the race the car section should be about 75% longer and end at giant low res possum house. I should need to get out of my car
and walk into the possum house. And I become a possum. Possum now phase 2. The possums quest should initially start straight and then be
a fun mini game that takes me further away from the starting point. At the end of the possums missions end at a parked plane.
Automatically get me out of the possum but I need to manually enter the plane and take off from the ground. The plane should have to fly
lowish over moorooka initially straight. Covering a backwards direction to what I drove and played as the possum for." Also: "When I
click start race immediately hide the menu", and "check the overall feel of the race feels fun and polished".
- **The car** drives the lap from the line to a giant possum house on Goodwin Terrace: 2.4 km (1.7 times the 1.4 km it was), yellow gates
  about every 180 m. The last gate stops the car.
- **The possum house**: cream walls, a red roof, a green band, two big windows and a tall door with a warm light inside, a path from the
  road to the door and a giant possum on the ridge. Low and blocky on purpose, one draw call (two more for the possum). On foot between
  legs the race lets you out (`race.free`, `body.bsraceout` shows Get out and Get in); run in the door (within 4.5 m) and you're the
  possum.
- **The possum** (`RACE_POSSUM`, from `tools/race/legs.py`): straight along Goodwin Terrace (two rows of boxes), then a gum-leaf hunt down
  Homestead and Harlock Streets, along Fegen Drive past the possum's own house and up Kingwell Street to Mayfield Road: 0.95 km, a green
  line and small gates (5 m either side) every 75 m or so. A bunch of leaves every 20 m, weaving side to side; every fifth one up high
  (jump), every seventh golden. Each is half a second off your time (two for a golden one, and a burst of speed); quick ones in a row
  chime higher and higher. The card counts them.
- **The plane** is parked facing back west at the end of the possum's run. Out of the possum by itself, you walk to it and get in, then
  take off straight down Mayfield Road. The plane's way (`RACE_PLANE`, then the lap backwards from Weir Street to the line) is smoothed
  so its corners are curves. Rings: the first 320 m along (13 m up), then about every 200 m, 19 to 29 m up, and a big chequered ring
  over the line to finish. A ring through: a tick, "Ring 3 of 12" and a ding. Missed (across its line outside it): a cross, a low buzz
  and "Turn back"; it doesn't count until you go back through it, either way (Ash: "If I miss a ring the player should have to go back
  and get it rather than plus 2 seconds"). Gates the same.
- Every target has `D`, how far along the whole race it is (5.8 km), and progress, standings and "to go" count the same way. Best times
  are kept under the new length.
- Start hides the panel at once; the car picker shows only for racers someone else started it for.
- Boxes are a part per row of three (one draw call a row): hit one and that row is gone for you for 6 s. Leaves are a part each.
- The race's Autodrive can't be taken back: it drives its 10 s whatever you do (Ash: "Autodrive on race disable hard steer to take
  control").
- **Practise while you wait** (Ash: "Whilst waiting for players to join my race I want an option to be able to practice driving"): a
  button on the race panel puts you in a car on the line with the course drawn and keeps you hosting; "Start the race · 2 here" stays top
  left (the upgrade chip moves down a row for it) and brings the panel back. Cancel stops practising and hosting.

### The race for racing each other: leaves you need, the Autodrive cannon, a tidier panel (24 November 2026)

Ash: "Focus less on time trial and more on multiplayer. For example make the person have to get gum leaves as time off is not relevant
for multiplayer"; "Polish this ui" (the race panel); "I want the autodrive to automatically kick in and lock my controls for 15 seconds
whilst it boosts forward like the cannon in Mario kart. The plane rings are slightly too low and should not render until a player reaches
the plane"; "Turn up car turning to 140".
- **Gum leaves are needed, not time off:** the plane's gate won't let the possum through without 15 (a golden one counts 3 and gives a
  burst). Short of them there, a buzz, "15 more gum leaves first", and the arrow and diamond on the nearest leaf left. A leaf you take is
  gone for the other racers for 12 s ("leaf" message), and they hear about golden ones. The card counts "🍃 7/15", the standings show each
  possum's leaves, and the results how many you grabbed.
- **Autodrive cannon:** it goes off the moment you hit its box, drives the course for 15 s at 1.6 times the speed (up to 900 m), and
  nothing you press stops it.
- **Rings:** 300 m apart (were 200 m: "On the plane move the rings further apart"), 18 m, 24 m, then 24 to 34 m up (the finish ring
  18 m), and drawn only once you reach the plane (their own part, shrunk to nothing till then).
- **Car turning** 140% by default (was 135%).
- **The race panel:** the three parts as three tiles, the length beside the title, your car, the racers with their handicap steppers (the
  steps explained once, under them), Invite as a quieter outlined button, and Start the race big at the bottom, always in view (the panel
  scrolls under it, and stops short of the version in the corner), with Practise first and Cancel under it.

### Gum leaves up high (24 November 2026)

Ash: "I want the gum leaves to be more obvious and at the tops of trees houses and light poles and occasionally on the ground."
- 25 leaves along the possum's way after its straight (`RACE_LEAVES`, from `tools/race/legs.py`): on Kingwell Street's five street lights
  (the ones the possum climbs), then by turns on the middle of a house's roof (houses of 40 to 400 m2 within 28 m of the way), up a tree of
  4 m or more within 16 m, and now and then on the ground beside the way: 8 roofs, 8 trees, 5 lights, 4 on the ground. None within 12 m
  of another. Every sixth one up high is golden.
- Each sits a metre over what the possum stands on there (`C.raceSurf`, the possum's own `surf`, worked out when you become the possum,
  once the roofs and trees are in). You pick one up standing within 2 m of it on what it's on (2.6 m on a roof or a tree).
- Bigger (2.5 times; golden 3.1), with a column of little diamonds rising 6 m over each so it shows from down the street.

### The race's start, the possum's leaves as its goal, rounder rings (24 November 2026)

Ash: "Make the possum leaves more like the objective rather than the gates or combine them so person has to do both. The plane rings are
a bit too ugly. Be slightly more forgiving with radius for plane ring. The arrow in the plane is almost good but sometimes hard to know if
it means up or down. The time trial box can be bigger. Auto collapse the launch control or similar box on race start. On the grid get ready
remove that ... Make the camera angle start like this screenshot. I want to see the 3 2 1 more obviously."
- **The possum's leaves are its goal:** no gates on its way now but the one at the plane. Till you have 15 the arrow and the diamond point
  at the nearest leaf left from just behind you on (each leaf's place along the way is worked out at the start), then at the plane. The
  card says "🍃 7 of 15 leaves", then "Got them! Run for the plane". Your place among the racers counts your leaves on the way.
- **Rings:** round gold tubes with a pale lip on the inside, lit (and a touch of glow) so they look round; the finish ring a chequered tube.
  Through within 3.5 m of the rim (was 1.8 m).
- **Up or down:** the arrow lies flat and only turns; under it a green "▲ Climb 12 m" or an orange "▼ Dive 8 m" when a ring is more than
  5 m above or below.
- **The race card** is bigger mid-race (it has the top row to itself: up to the width less the two round buttons, larger type).
- **The start:** no "On the grid. Get ready!" for whoever started it (those someone else started it for are still told). The camera goes
  behind the car, looking up the road, when you're put on the grid and again at 3 (`C.camReset`), and the upgrade chip folds to its name
  (`C.upClose`). The countdown is much bigger, with a dark edge, popping in on each number; Go! in green.
- **The car's gates** a little more forgiving (Ash: "Slightly more forgiving on car objectives"): through within 10 m of a gate's middle
  (was 8 m), 12 m at the house (was 10 m).
- **Your car's logo** (Ash: "During the race instead of showing launch control; hide that box and put a symbol on my car instead based
  on the upgrade I've chosen"; then "I don't like the circle symbol on the car. I want it actually on the car itself like a logo on the
  car"): the upgrade chip is hidden mid-race, and your race car's sign (🚀 Rocket, ⚡ Launcher, 🔥 Nitro, 🛣️ Grip) is painted big on the roof
  (1 m), on the back window (what you see from behind as you drive) and on both front doors, moving with the car as the model draws it (`C.carPose`: place, heading, pitch, roll; `badgeMake`, a
  canvas texture; one draw call). No plate.
- **Some rings lower** (Ash: "Plane occasionally a bit closer to ground"): every third one 15 m up.

### A race around Inverloch, started by Ash (24 November 2026)

Ash: "Add a car race with similar rules to Inverloch. Just car only. It should start by speaking with ash who is opposite 11 Norman Rd"
- **The same race, cars only:** `townRace` takes a course (`RACE_MOO`, `RACE_INV`: its name, its lap, whether it's cars only, and who
  starts it). Inverloch's has no possum house, possum, gum leaves, plane or rings: gates about every 180 m all the way round (13), the last
  one the line itself (12 m wide), and the rest as in Moorooka: the four cars, handicaps, the host and invites, practice, power-up boxes
  (here each row on the straightest road within 50 m, not across a corner), the news line, the car's logo, missed gates turning you back.
- **The lap** (`INV_RACE`, 2.6 km; `tools/race/inverloch.py`): from the line on Norman Road just west of Ash, west along Norman Road, up
  Florida Avenue, east along Victoria Street, up Evergreen Avenue, east along Toorak Road, down Abbott Street, south-west along Ramsey
  Boulevard and Surf Parade, west along Veronica Street, up Ebor Avenue and west along Norman Road, past Ash, to the line. Inverloch's
  main roads don't share points with the streets that meet them, so it's each street's own line cut where the next one meets it, not the
  network's shortest way (`tools/race/net.py` reads Inverloch's map too, with `RACE_TOWN=inverloch`). Nothing solid on it; every gate on
  a straight.
- **Ash** stands across Norman Road from number 11 (its house is at -1592.6, 411.6 in the model; he's at -1580.5, 388.1, on the far
  verge), by the front of the grid, in a race-yellow shirt with a chequered flag in his right hand (`flagPart`, a fourth part on his arm).
  He turns to you when you're close and waves the flag over his head while you're within 30 m, holds it up through the countdown and
  brings it down at Go. Walk up to him (3.4 m, or 9 m in a car) and he asks if you're racing: "Let's race" opens the race panel (or, if
  someone else is getting one together, "Count me in"). Jump to > Race around Inverloch ("Talk to Ash: across the road from 11 Norman
  Road") puts you on your feet 3 m in front of him (`T.standAt`). His name over him within 70 m. Drawn only within 300 m, made the first
  time you're that close; checked each frame from the race's own frame.
- Moorooka's race is as it was.

### Jump to the bakery and the library after the A'Beckett Street rebuild (24 November 2026)

After [#221](https://github.com/Ashley-Pettit/3dModels/pull/221) split the bakery from Alex Scott's and moved the library's round window
and "Library" glass to its entrance corner (Ash: "your call on how to merge as long as only Inverloch affected"):
- **The bakery:** Jump to put you inside the chemist's new corner (the middle of the bakery's own, shorter front is 5.5 m east of the
  whole frontage's). You stand where you did before, out from the whole frontage, and look at the bakery's own front.
- **The library:** you stand out in front of its entrance corner (6 m along, 13 m out from it) looking at the doors, so the round window,
  the "Library" glass, the Hub's sign and the Open flag are all in view (it looked at plain glass).
- The hotel's window-making function is `sash`, not `window` (which hid the browser's own `window` in that block).

### Turbo on the Boost button, a higher start view, inviting from Ash (24 November 2026)

- **Turbo** (Ash: "I want turbo to make my boost btn more powerful but not auto boost on accel"): the mechanic's Turbo and the race's
  Rocket now only change the Boost button: 40% more top speed on boost (210 to 294 km/h by default) and 1.6 times the push
  (`PERK_X.turbo`, `PERK_X.turboPush`, `r.boostPush`). Off the boost the car is as it was (it had a quarter more top speed all the time).
  The car's top speeds are read from its settings as they are now (`R.carTop`, `R.carBoostTop`), not fixed when the car code started, so
  an upgrade, or a race car, counts straight away; the race's `spdK` is just the handicap now.
- **The race's start** (Ash: "Polish how the race starts, position the 3rd person view of my car earlier and higher"): on the grid and at 3
  the view is 13 m behind the car and about 5 m up, looking down the road over it to the line (`C.camReset`: `camBack` 5.5 m, pitch
  -0.3); once you're off the line it glides in to the usual view (7.5 m back, about 3 m up) in a couple of seconds. It was low and level.
- **Inviting** (Ash: "I want invite people to race like in moorooka"): the race panel's Invite someone works in Inverloch as in Moorooka
  (the link puts them in a car on the grid by Ash, with "Ash is hosting"); Ash's card has it too: Invite someone shares the link and opens
  the race panel.

### The car's logo on the roof only (24 November 2026)

Ash: "Just one symbol on the car on top. ATM there is two". Your race car's sign is painted on the roof and nowhere else: the sticker on
the back window and the two on the doors are gone (from the higher start view and the chase view the roof shows well). In Inverloch it
never showed: that town's cars sit 0.25 m up and come in three heights (roofs 1.74, 1.88 and 1.92 m up), and the model doesn't say which
you're in, so there it sits at 1.94 m over the part of the roof all three have (`RACE_INV.logo`); on the lowest (sedan) it's a hand's
width over the roof.

### The race's arrow looks ahead; the yellow line only to the next checkpoint (24 November 2026)

Ash: "In the race I feel like the arrow is too late to show I need to turn. I miss the road before realising I needed to turn. With the
yellow path only show the path to the next checkpoint."
- **The arrow** (driving): it points at a spot along the course ahead of where you are on it (`roadAhead`), further the faster you go (35 m,
  up to 120 m at about 130 km/h), so it swings round before the corner does, not as you reach it. Under it, a yellow pill names the next
  real corner within 160 m, which way and how far ("↱ Right turn · 80 m"). The distance under the arrow is still to the next checkpoint.
  More than 30 m off the course it points back to the nearest bit of it; having missed a checkpoint it points back at that.
- **The yellow line** is a piece for each of the car's checkpoints, made with the rest of the course on the grid (`lineP`, one part each,
  `lineAt` only moves them): in a race only the piece from the last checkpoint to the next one shows; practising, all of it.
- **Inverloch's road marks were under its roads** (its roads sit 0.11 to 0.34 m over the ground; the marks were 0.16 m): the yellow line,
  the start line on the road and the gates' chevrons go 0.2 m higher there (`RACE_INV.lift`).

### Walking in Google Maps style, number 6's stairs, not getting stuck, eyes at 2.4 m (24 November 2026)

- **Google Maps style on foot** (Ash: "In Google map mode, make walking similar to the car with a tap to auto move or hold to walk. Pretty
  much same controls"):
  - On a computer: hold the left button and you walk, the mouse left or right of the middle turning you (as it steers the car). Hold the
    right button and you walk backwards. A quick click walks you to the spot (`F.mouseWalk`, `mwGo`, `mwSteer`, `F.mw`).
  - On a phone: a tap on the view walks you to the spot. The stick and a finger on the view's left half walk you as before.
- **Number 6's stairs** (Ash: "Fix the stairs, I can walk up them and got stuck"):
  - Your eyes follow the ground eased, so climbing, your feet worked out from them were most of a metre under the stair you were on.
    A stair more than 0.8 m over them didn't count as something to stand on. Up the stairs, a step onto "nothing" is taken back, so
    you stopped partway up. What you stand on is now the surface found under you last time (`P.stand`, `feetP`).
  - Up there, a step had to land 0.3 m clear of every edge. The stairs are a metre wide, so off their middle no step counted. Now, if
    you're already that near an edge, any step that keeps you on something goes.
  - Walking up each of the three stairs (and the new side stairs) with the stick, in the middle and 0.35 m to each side: you now reach the
    top every time. Before, off the middle you stopped 0.5 m up.
- **Not stuck** (Ash: "Add an anti stick if a person is trying to move but can't"): on foot, if you push for 0.8 s and go less than 0.3 m
  (`bsUnstick`):
  - inside a town's solid walls, you're moved out to the nearest clear spot within 4 m;
  - otherwise, half a metre the nearest way round to where you're pushing (30, 60, then 90 degrees either side) that you can step to, so
    you slide round a corner or along a rail, not through it;
  - if you can't step anywhere at all, nothing takes a step back for 0.7 s.
- **Eyes 2.4 m up** to start (Ash: "Starting height to 2.4"; was 2.6).

### The plane's power on a phone (24 November 2026)

Ash: "I don't know how I feel about the new plane controls in moorooka 3d. I now have no real way to slow down on phone. We previously had
up down. This way is better for up down but I now can't adjust throttle. Is there a better way? Don't change heli or drone".
- The left stick stays as it was: up and down climb and dive in the air, sideways turns; on the ground, up is power.
- The two buttons between the sticks are back for the plane, now Faster and Slower. In the air they move a power lever that stays where
  you leave it (a tap is a notch of 10%, holding moves it about 60% a second). It is full when the plane leaves the ground. The plane
  settles at the speed for that power, from flat out down to 58 km/h; under about 87 km/h it sinks, which is how it comes down to land.
  A bar beside the two buttons shows the power (yellow, full to empty) while it flies. On the ground, hold Faster to go and Slower to brake and back up.
- The hints and the get-in and get-out messages say so. The helicopter, the drone and the keyboard are unchanged.

## The Bohain Street junction's outer sides: the footpath, the lawn and the road's edge (25 November 2026)

Ash, with a picture from above the park on his iPhone: "Fix this in the moorooka model. Note broken footpath, grass and road issue".
East of the island, where Bohain Street's two arms become one street, the ground plan had each arm and the street at its own mapped
width, so the road's edge jumped where they meet:

- **Park side:** a bump of lawn 2 m into the road at the end of the north arm's curve, then the edge stepped 1.5 m back.
- **House side (9 Bohain Street's corner):** a hook in the road's edge, lawn half a metre past the kerb's round corner.
- **Footpath:** the south arm's footpath and the street's each ran 1.7 m behind its own kerb, so at the hook they stopped 1.5 m apart.

Now (`tools/ground/beau_corner/shapes.py` `JN_*`, `corner.py`; `surface/2_6` and `3_6`, 38 m2 changed):

- **Park side:** the road's edge follows the arm's curve to its end as the photograph has it (x -244.5), then runs straight to where the
  street's mapped kerb is right again (x -211.87). The photograph has that stretch under trees, so the straight is inferred: a kerb
  does not step sideways. The road is up to 1.8 m narrower there than the street data has it (about 8.7 m wide at x -240, 10.4 m from
  x -212).
- **House side:** the road's edge follows the kerb the model already draws round that corner.
- **Footpath:** one strip round the corner, 1.62 to 2.88 m behind that kerb, from where the arm's path is right (x -250.6) to where the
  street's is (x -237.4). The two old ends went to lawn.
- **Kerbs** (they are drawn on the medium and sharp settings, not the light one): the model's six kerb points along the park side's old
  edge are left out (6 more cells in `kerbOff`) and `MOO_CORNER.k` is that kerb on the new line, 37 m of it, the same size as the
  model's (0.22 m wide). `townBowls` draws it only where the model draws kerbs (`hasKerbs()`: the light setting has no fences either),
  and makes the medians again when the model that takes over draws kerbs and the last did not. Dumping the kerbs again: those six
  points gone, nothing else changed, no new corner.
- The beta page (`beta/app.html`) has the same change: it shares the ground plan and `kerbOff`.

Checked on a local build with `tools/ground/beau_corner/look.py` (new: pictures from set views, and the kerb dump `corner.py` asks for):
from above at desktop size, and Ash's view at phone size on the light setting and the sharper one. A second run of `corner.py` changes
nothing. Explore's input and loading are not touched; the two-finger test in Moorooka held on the first go and after 30 s. In Logan and
Inverloch it held after 30 s, and the first go misread the stick part way through its move, the same on `main` (the test's timing on a
slow software renderer, not the app).

Not done: the far-off ground picture (`ground.webp` and the detail tiles) still has the old edges until the sharper ground loads; the
arms themselves are as mapped (the south arm's kerb and footpath lie about a metre nearer the island than in the photograph); the
park side's curve is still the mapped line's 4 m straights.

## Ash's letterbox: a bigger icon, a little higher, and letters sent from it (25 November 2026)

Ash: "Make the letterbox icon slightly bigger and just slightly higher. Allow me to also send mail from my mailbox". In `app.html`
(`.bs-peer.bs-tap`, `MOO_LOCALS`, `townMail`):

- **The icon** is 33 px (28 before) with its 📬 at 18 px (15), and sits 0.15 m higher (`tagY` 1.45; the green envelope with it, `markY`
  2.0). It still hides while it would overlap a stick with 16 px to spare (`overSticks` now takes 17 px as half the icon).
- **Sending from the letterbox:** its card now has the post office's To and Letter boxes and Send it under his letters (`write()`, shared
  by `P.card` and `P.box`), with the same three letters every 5 minutes and the same offer to share the app afterwards. Anyone else
  tapping number 6's letterbox is still told their letters are at the post office.

Checked on a local build at phone size as Ash, standing at the pier: the icon before and after, the card, and a letter typed and sent
(the post caught by the test, not sent: one message, to, from and text as typed). Explore's input and loading are not touched; the
two-finger test in Moorooka is in the pull request.

## One car family in every town (25 November 2026)

Ash: "Push the new cars also into Logan and moorooka", then "Update the parked cars and such with these. Remove the other car
models to save space". Bangerz's sedan, wagon and ute (ai-forge `src/features/inverloch3d/life.ts`, `drawCar`) are packed into
`app.html` as `TOWN_CAR_SHAPES`. Moorooka's and Logan's traffic, the Magic Mile's car yards and the white ute in a drive use
`townCarPart`; the models' parked and driven cars use `window.anCarShape`, patched into `moorooka-model.js` ?v=72 (`Du`, the
parked car, tinted per car as before) and `logan-model.js` ?v=46 (`Rs`: a sedan, wagon or ute in turn; buses unchanged). The old
box sedan, the car yard's car and both models' own car shapes are gone. When either model is rebuilt from ai-forge, make the same
change there.

## Moorooka: grey boxes made recognisable from Street View and the satellite (30 November 2026)

Ash: "Keep working on the moorooka model. Using street view and satellite make improvements to areas of the model which are not
yet recognisable. Look for missing businesses, grey buildings, house errors, pathing mistakes, roads that aren't right", and "To
avoid constantly saving images, save street view photos when used".

How the places were found: every surveyed building is decoded from `town.json` (count, eave, ridge, roof colour, kind + 4 x inside
+ 8 x roof shape + 32 x solar, then the outline) and checked against `MOO_STYLE`. 599 of the 711 big buildings (kind 2) had no
style: the model draws those as plain grey boxes with rows of small windows. The biggest, and the ones on the main roads, were looked
at first. For each: Google Maps for which business is where (search the name; the place's own `!3d`/`!4d` in the address is its
point), then Street View from the nearest point on the street's centre line, looking at the building.

- **The Magic Mile's Motorama row** (#661): Toyota (with its used car office and yard at 1032 and a tall pylon), Mitsubishi and the
  car buying office (1060), Kia (1086), MG (1130), Ford (1166) and Chery (1178).
- **Big grey boxes**: eight buildings in their real colours (29 Gow Street, 24 Dexter Street, 951 Ipswich Road, 44 Baldock Street, two
  on Muriel Avenue, the Anson Street townhouses, St Brendan's).
- **Yeerongpilly Green** (Street View, September 2024): the town centre's copper-coloured upper storey and its ribbon of dark
  windows, from the Queens Way laneway round the south-west corner; Woolworths' sign moved to that corner (it had been on the King
  Arthur Terrace wall, which is plain grey); Goodlife's sign raised to where it is, high on the copper; the YG badge on the grey
  corner north of the laneway; the YG slab in the square, listing who is inside but not on a street wall (the bottle shop and the
  places to eat, from Google Maps); a flat roof (the satellite), where a low gable had stood a grey triangle over the copper. Also
  the office east of Figtree Street, and the old Animal Research Institute's brick buildings under hipped terracotta roofs. A big
  building (kind 2) shaped like an L or a T always gets a flat roof, so those two are kind 0, whose walls under 4.4 m keep them from
  being drawn as highset houses.

- **The main roads' biggest grey boxes** (1 December 2026): ABSOE's cream-clad block on Station Road with its sign, the beige
  warehouse at 460 Beaudesert Road, 121 Evans Road's white cladding, EGR's charcoal office and its reception sign, the brick units
  at 201 Evans Road (Wall and Floor, COMTEL, PHILCOMM) and Ampac's light grey block at 210. 210's dark offices were tried as one
  dark colour and left grey: a whole building in the offices' charcoal read as a black slab in the shade.

- **Stimpson Park and the Moorooka Lions park** (1 December 2026, the satellite view): the Lions park along Moolabin Creek was a lawn
  with scattered trees where the satellite shows bush, and Stimpson Park lacked the big trees along its Ipswich Road side.
  `tools/ground/parks_bush.py town.json parcels.geojson out.json --write` plants 293 gums and broadleaf trees (kinds 0 and 1) in the
  parks' own lots from the cadastre (Stimpson Park 508SL1195 and 507SL1195; the creek reserves 506SL4101, 900RP842919, 717SL4101):
  in Stimpson Park a row along Ipswich Road, a dense south-west corner and a few in the open middle, keeping clear of Flick's walk,
  the pigeon, the shelter, the toilet and the bollards; along the creek, bush with a clearing round the playground's shelters and a
  grassy strip by Ipswich Road. 6 m apart, and 6 m (Stimpson) or 5 m (creek) from the trees already there. Seeded, so a rerun on the
  original `town.json` gives the same trees; run it once only, as a second run plants more.

Tools (in the session's scratchpad, not the repo): `walls.py <building> "<street>"` prints a `MOO_STYLE` `at` and each wall's
`MOO_FRONTS` `a`, `b`, `n`, `kerb`, `across`; `svpt.py "<street>" lat lon` prints where on the street to stand and which way to look.
`tools/ground/shop_wall.py` does the second for a Google Maps point.

**Street View photos.** Street View in the browser pane: `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=<lat>,<lon>&heading=<deg>&fov=90`
gives the nearest panorama, sharp only after a first screenshot: navigate, wait 5 s, a tiny screenshot, wait 4 s, then the real one.
Every photo used is kept on Ash's PC in `Downloads\Moorooka Street View`, with `index.json` saying where each was taken, which way it
looks, its date and what it shows (Google's imagery is not put in this public repo). Look there before taking a new one.

Not done: the back streets' smaller workshops (about 450 big buildings still unstyled, most outside Moorooka itself), the Clapham
rail yard (grass in the model, a gravel yard with stacked sleepers in the satellite view), Figtree Street (not in the street data:
the street is drawn but has no name), Ballistic Beer Company on McCarthy Road (its front is not visible from the street).

## Moorooka: fences and trees off the roads (1 December 2026)

Ash: "There are some fences on roads and buildings too close to roads ... Fix broken paths, trees on roads". `tools/ground/off_roads.py`
(run once, `--write`) checks every fence and tree against the carriageways (town.json roads, class 5 or less, half their width each
side, which matches the ground plan's asphalt: checked across Hansen Street, where Street View shows a 3 m verge and footpath):

- 53 house front fences (`MOO_LITE`) that stood on the asphalt or within 0.7 m of it, along the street, are moved back onto their
  lots to 1.5 m behind the asphalt's edge, never into the house behind (7 whose house is at the road too are left). 9 whose end poked
  into a side street are cut short (`from`/`to`).
- 4 boundary fences (`town.json` `fences`) trimmed off the carriageway.
- 115 trees moved: in streets to the nearest open spot within 6 m, on Toohey Forest's tracks just off the track.

Not done: about 30 buildings stand partly in a carriageway, mostly where a street is drawn wider than its reserve (Hansen, Vale and
Carson Streets) or at a dead end's turning head. The right fix is the streets' widths and the ground plan, not moving the houses.

## Moorooka: the half-chain streets at their real width (1 December 2026)

Ash: "Keep adding detail to moorooka following prev rules" (fences and buildings too close to roads, from 1 December). The
buildings left standing in a carriageway last time were mostly on streets drawn as wide as their whole road reserve.

Many of Moorooka's older streets sit in a half-chain reserve, about 10 m from property line to property line. `suburb_streets.py`
never drew a local street narrower than 7.2 m and the designed square measured some at 10 m, so on those streets the asphalt took
the whole reserve (Hansen Street at 9.8 m in a 10.1 m reserve) or, where the centre line sits off the reserve's middle (Carson
Street, 3.5 m), ran into the lots. The satellite view (Hansen, Percy, Carson Streets) and Street View (17 Vale Street, 33 Hansen
Street) show about 6 m of road, a verge of about 2 m each side, no centre line, and a footpath on some.

`tools/ground/narrow_streets.py <repo> parcels.geojson --write` (about a minute; run once, a second run finds nothing) measures the
lots each side every 4 m along every local street and fits 33 of them (Albemarle Street, Baldock Street, Biarra Street, Cam Lane, Carson Street, Caskey Street, Coin Street, Ellen Street, Engineering Street, Forest Street, Giardini Lane, Hansen Street, Horatio Street, Kiltie Street, Percy Street, Pitt Street, Radburn Lane, Tiverton Street, Vale Street, Wall Street, Wharton Street, and two unnamed lanes):

- the road is the reserve less 4 m (a 2 m verge each side), a lane the reserve less 1 m, never wider than it was;
- on half-chain streets and lanes whose centre line is more than 0.5 m off the reserve's middle, the line moves there, gently
  (taken over 60 m, smoothed over 40 m) and tapering to where it was over 12 m at a junction: Albemarle Street, Cam Lane, Carson Street, Caskey Street, Coin Street, Ellen Street, Engineering Street, Hansen Street, Horatio Street, Kiltie Street, Percy Street, Radburn Lane, Tiverton Street, Vale Street;
- the ground plan: asphalt left outside the new road becomes lawn, or concrete where a driveway, a yard or an apron is just
  past the old kerb or where the street has a footpath on that side (the footpath brought in to fit the verge), and the corners
  where it meets another street keep a 3 m curve of asphalt; 9567 m2 changed, 783 m2 laid;
- 40 parked cars moved to the new kerb, and 11 taken off a street under 7 m where both sides had them (the side with more keeps its cars);
- not counted: a side whose nearest lot is over 4000 m2 (a railway corridor, a park, a school) or that faces another street first
  (a service road beside a main road), so Fairlie Terrace under the railway, Tennessee Avenue by the park and Unwin Street beside
  Ipswich Road are left as they were.

At their new width these streets are drawn without a centre line, as Street View shows them. `tools/ground/off_roads.py`
afterwards found no tree or fence the moved streets reach. Buildings standing in a carriageway went from 46 to 38: what is left
is mostly a footprint that pokes into its street's reserve (an awning, a lean-to), not a street that is too wide.

## Moorooka: Clapham Yard and Chale Street (1 December 2026)

Ash: "Keep adding detail to moorooka following prev rules". The yard was on the 30 November list as not done: grass in the model, a
gravel yard in the satellite.

`tools/ground/clapham_yard.py <repo> --write` (run once): shapes taken off a 19z satellite view of QR's Clapham Yard at Yeerongpilly,
located by a pin dropped at a model point (-1290, -180), at 0.345 m a pixel (the view is kept with the Street View photos on Ash's
PC as `clapham-yard-19z.jpg`):

- concrete: the old building's slab where trucks and caravans park, the yard east of Chale Street, and the yard south of the T past
  the flour mill, each stopping 2.5 m short of the westmost track (about 27,000 m2);
- asphalt: the heap of dark ballast, the yard's drive from the slab down to Chale Street, and Chale Street itself;
- left as grass: the fenced paddock south of the slab and the trees by the ballast heap;
- `town.json`: Chale Street, which stopped north of the yard, runs on south past it to a T; a new street (also Chale Street, 6.5 m,
  no footpath) runs west from the T along the mill's north wall to Fairfield Road's median break, where it joins the model's own
  crossover. One boundary fence that stood on the new street was trimmed off it (`off_roads.py`).

Checked: the satellite and the model side by side at the same scale (the drive, the heap, the slab and the mill line up), and a
walk down Chale Street. Not done: the yard's extra sidings (the model has the four running lines, the satellite about eight tracks)
and the stacks of sleepers south of the T.

## Moorooka: grey boxes, part 2 (1 December 2026)

Ash: "Keep adding detail to moorooka following prev rules". The 30 November list left about 450 big buildings (kind 2) with no
style, drawn as plain grey boxes. This batch takes the biggest of those near Moorooka's centre (within 900 m of the shops, with no
business front of their own), each looked at in Street View from the nearest point on its street (`svnear.py <building>...` in the
session's scratchpad prints that point and heading for any building), and coloured in `MOO_STYLE`:

- unit blocks on Beaudesert Road: 91 (beige), 216 (white), 279 (mustard and dusty pink), with `noShop`, since the
  model puts its own shopfronts on any wall facing Beaudesert Road;
- storeys as in Street View where the survey's eaves were a floor or two short (checked against the model's ground): 91 and 279
  Beaudesert Road and 3 Gainsborough Street three, 216 Beaudesert Road four, 15 Kipling Street two;
- unit blocks and townhouses behind it: 128 Hansen Street, 27 Wall Street (tan brick), 3 and 20 Gainsborough Street, 19 Caskey Street
  (dark roofs), 43 Dinmore Street (sage green roofs), 8 and 15 Kipling Street, 35 Homestead Street (pale yellow);
- Moorooka State School's hall on Brier Street (pale grey iron; its lower red-brown brick is not drawn, one colour a wall);
- the Baldock Street end's workshops: 28 Baldock Street's white units, 11 Baldock Street (the Woodworkers Company's factory, dark green),
  11 Dexter Street's tan weatherboard workshop, 13 Ellen Street's weathered timber sheds, 22 Kensal Street's pale grey warehouse.

Two signs in `MOO_FRONTS`: the Queensland Ostomy Association's board on a pole by its fence at 22 Beaudesert Road (it is on the fence
itself), and THE WOODWORKERS on the factory's containers at 11 Baldock Street (no Jump to: its shop on Ipswich Road has that).

Looked at and left grey: 21 Ellen Street (hidden by bush in Street View), and two big buildings inside the school grounds (60 m from
the street). The photos are with the others on Ash's PC (`Downloads\Moorooka Street View`).

## Moorooka: grey boxes, part 3 (1 December 2026)

Ash: "Keep improving model". The next 16 unstyled big buildings (kind 2) within 1.1 km of the shops and within 20 m of a street, from
Street View in the same way (`svnear.py`, then a check of which building spans which part of the photo, from the camera's position):

- units: 32 Hamilton Road (three storeys), 10 Bow Street (three over parking), 30 Keats Street (townhouses under terracotta, hipped),
  27 Helles Street;
- 18 Lyon Street: a big white Queenslander under a grey hipped roof (left a big building, kind 2, with `hip`);
- workshops: 180 Station Road (cream iron), 44 Baldock Street, 41 Evesham Street (twin white gables and the white building beside),
  27 Ellen Street (a sage grey shed with a stepped parapet, and the cream one next door), 15 Michlin Street (tan) and its slate blue
  neighbour, 18 Raynham Street's big warehouse, and the Woodworkers Company's brown brick building at 11 Baldock Street;
- taken out (`gone`): the 1,784 m2 shed at 74 Chale Street. Street View (September 2022) and the satellite show Clapham Yard's car park
  and ballast heap there, so the model had a big grey box standing on the yard painted in part 1 of the yard work.

Left grey: the two sheds at the end of Raynham Street (behind a construction fence, not clear which is which), and 114 Ellen Street
(the camera stands right in front of it).

## Moorooka: grey boxes, part 4 (1 December 2026)

Fairfield Road's big buildings from Street View: Weston Milling's flour mill (859 Fairfield Road) in beige concrete with a flat top at
about 26 m (the survey had its eaves at 17 m and the ridge at 31 m, so it stood as a low box under a tall gable), 909 Fairfield Road's
warehouse, 715 (white render) and 772 (weathered white iron). Also 8 Fairy Street and 95 Gainsborough Street's units and 41 Unwin
Street's charcoal workshop. The mill's silos are not drawn.

## Moorooka: grey boxes, part 5 (2 December 2026)

Ash: "Keep improving". Ten more from Street View, in the industrial streets south of Moorooka (Salisbury) and at Yeerongpilly:
50 Textile Crescent (the old textile mill: white iron sawtooth sheds, drawn as one white box), EGR's office at 50 Standish Street,
41 Standish Street and the warehouse across Raynham Street, 495 Tarragindi Road (ochre), 15 Commerce Street (cream and sage green),
22 Raynham Street (slate grey), and 8 Ethel Street (white, two buildings) and 12 Pulle Street (grey-blue) off Fairfield Road.
Left grey: 32 Industries Road (behind trees in Street View).

## Moorooka: grey boxes, part 6 (2 December 2026)

New three-storey unit blocks at Yeerongpilly (80 Wilkie Street, 7 Stamford Street with its grey hipped roof, 8 Livingstone Street)
were two storeys in the survey: raised to three from Street View against the model's ground, and coloured white. Also 24 Keats Street's
units and the red shed at 37 Davey Street, Salisbury. Looked at and left grey (blocked in Street View): 24 Anson Street, 809 Fairfield
Road (a parked truck), 42 Raynham Street.

## Moorooka: Slipstream Brewing Co (2 December 2026)

Ash: "Make slipstream more recognisable". From Street View (September 2026) of 94 Wilkie Street, Yeerongpilly: a black iron building
with its name in red script high on the front and no windows to the street, and in front of it, filling the yard to the footpath, the
beer garden behind a low block wall with a dark steel lattice fence (crossed braces) covered in creepers, a black gate at the north end,
red umbrellas and a pergola. The model had a black box with two rows of house windows, a small white sign and a car park out the front.

- `MOO_FRONTS` (its sign front): `face` paints the wall's own colour over the model's windows; `sy` sets the sign high and big; `script`
  draws the name in script; `garden` is new, a fenced beer garden out the front (its floor, fence, gate, creepers, picnic tables under
  umbrellas, a pergola and a palm), drawn with the front's other shapes in the same draw call. Any front can use it.
- `town.json`: the four parked cars in the yard taken out.

## Explore: walk up to a car or person, WASD, your name, straight to the spinner (2 December 2026)

Ash, 2 December 2026: "when I click move, if I click on a car or person move to then object rather than just the ground", "When I
join on mobile it's not asking me for my name. On desktop combine name with the other initial stuff. Change gamer on all models to
be like wasd", and "When the app first loads I see the news background, go straight to the spinner".

- **Click (or tap) a car or a person to walk up to it** (`clickGo`, Moorooka only: the other towns' models have no `pickThing`). If
  the car or person is nearer than the ground the click hit (or within 1.5 m of it), you walk to 2.6 m short of a car or 1.3 m short
  of a person, on the line from you to it. Already that close, nothing happens.
- **WASD in every town:** the start card's "Gamer" choice is now called "WASD", with "Walk the streets with the W, A, S and D keys",
  and the toast says the same.
- **Your name on the start card, phone and desktop:** a phone with no saved name gets the name box on the start card (it used to skip
  it); a desktop always shows it, filled in with the saved name, so the name and the other first choices are on one card. A changed
  name is saved and sent to the others.
- **Straight to the spinner:** `build.py` puts a small style (`#exBoot`) at the top of each Explore page's head. It hides the page
  and draws the loading spinner and "Loading <town> 3D model" on the Explore background, so the news app's background never shows
  first. `exLoadDone` takes it away.

## App icons (2 December 2026)

Ash: "Can you improve the iOS app icons". The towns' icons were aerial screenshots of the models (a grey blur at icon size) and the
site's was Awesome News's. Now each is a small isometric scene on a sky gradient, drawn by `tools/icons/make.js`:

- the site: three little blocks of town (a red-roofed house, a blue-roofed one, a purple-topped office) round a crossroads;
- Moorooka: a white Queenslander with a red tin hipped roof, a jacaranda in flower, the street out front;
- Inverloch: sand and the blue inlet, a beach box with a red and white striped roof, a Norfolk pine;
- Logan: a glass office block in the council's purple with a gum tree, on a lilac sky.

`node tools/icons/make.js <dir>` writes `<name>-1024.png`; they are resized into `local/<town>/` (explore-icon 180/192/512 and
icon-180/192/512) and `icons/` (apple-touch-icon 180, icon-192, icon-512, favicon-64, and maskable-512 with the scene at 78% for the
safe zone). The links' `?v=` went up so phones fetch the new ones; an icon already on a home screen keeps the old picture until it is
added again.

## Moorooka: the roundabouts as they're built (2 December 2026)

Ash, 2 December 2026: "Improve the roundabouts". The model drew each of Moorooka's 13 roundabouts as a green drum 0.4 m tall
with a blob on top. Now (`townRoundabouts` and `MOO_RINGS` in app.html; `moorooka-model.js` ?v=82 leaves the old island out when
`window.anRings` is set), from the satellite and Street View (Mayfield and Tarragindi Roads, Koala Road and Weir Street, Goodwin
Terrace with Homestead Street and with Pampas Street, May 2024):

- **The island:** a white mountable kerb, a terracotta apron for trucks' back wheels, a second kerb, and a mounded garden of low
  shrubs, with a tree in the middle of the bigger ones.
- **A black board with a white chevron** on the island facing each street, pointing left, the way you go round.
- **A splitter island** down the middle of each street 7.5 m or wider (not a divided one): white kerbs, mulch and a plant or two,
  and a Keep Left sign. The two big roundabouts (Mayfield and Tarragindi Roads, Cracknell Road) have painted lines leading in.
- **A Give Way sign over the roundabout sign** on the left of each street coming in.
- Goodwin Terrace and Pampas Street's ring is drawn tight (4.9 m to its middle), so its island is as big as the cars going round
  allow (3.5 m), not the model's 1.6 m.

`MOO_RINGS` is each ring's centre and radius fitted to the street list (`town.json`, the roundabout flag), and each street's
bearing and width where it joins. The cars and the race still drive the rings as before.

## Moorooka: the What's here menu (2 December 2026)

Ash, 2 December 2026: "Onto the moorooka model add useful developer and council features. Similar to Logan. Merge this with
flood. Make it a menu and I press flood or (storm) or pipes etc". Moorooka's Flood button is now **What's here** (key L; called Council, then Layers, until Ash: "Not the word council, that's misleading", "Different word than layers", "Actually call it what's here"), for
everyone: Flood first (the same floods and notice as before), then Brisbane City Council's open data over the map: flood
planning areas, overland flow, stormwater, lots, zoning, heritage and character, power, and This spot (the lot you stand on,
its zone and overlays, and the nearest stormwater). It reuses Logan's Services button and card (`townServices`, with `svcMod`,
`svcAll`, `svcText` and `floodInMenu` in Moorooka's settings). The data, its sources and limits: `moorooka/council/README.md`.

## Services: labels on the lines near you (2 December 2026)

Ash, 2 December 2026: "If I'm close to a red line. Put a marker on it saying gas, water etc". With a service turned on (Moorooka's
What's here menu, Logan's Services), the nearest line of each kind within 15 m of a spot 8 m ahead of you (on foot; when flying
low, round the middle of the view, none from above 150 m) gets a dot on the line and its name: "Sewer 150 mm", "Trunk water main
375 mm", "Stormwater 375 mm", "Open drain", "High voltage power line"; in Logan also "110 kV power line" and "Gas pipeline". The
modules work out what and where a few times a second (`tagsNow`, handed to `ctx.tags.set`), and `townServices` keeps each label on
its spot every frame (`tags.update`, a camera matched to the model's). The labels can't be touched (`pointer-events: none`) and
nothing listens for anything, so the sticks are untouched. There's no gas in Moorooka: its gas mains aren't published.

## Settings: Usage, who visited and for how long (2 December 2026)

Ash, 2 December 2026: "Add usage stats to settings, who visited, how long". Each Explore visit (any town) posts a small note to a
public ntfy.sh topic (`explore-3dmodels-usage-v6q3p`, no account): the player name (or none), town, phone or computer, whether
it's the installed app, the seconds the page was showing, a random id for the visit and one for the browser (`an-uid`), and the
version. No address, no location; Settings, Privacy says so. A visit counts from 15 seconds showing; its note goes when the page
is hidden or closed and every five minutes while it's open (`townUsage` in app.html, started in `townModelOn`, stopped in
`townModelOff`). ntfy keeps notes 12 hours, so `.github/workflows/usage.yml` runs every hour (at 23 past) and
`tools/usage/usage.py` files them in `usage/visits.json` on the `usage` branch (one commit, never main, so it never publishes),
each visit once with its longest time, kept 400 days. Settings, Usage (Ash only) reads that file and the last 12 hours from ntfy:
today, the last 7 days and all time (people, visits, time, by town), who visited in the last 7 days, and the latest visits.
Anyone who knows the topic could read the notes, so nothing private goes in them.

## Logan: buildings that look real from the air (2 December 2026)

Ash, 2 December 2026: "improve logan 3d. Keep the app small but make the buildings at least from high level look realistic."
From a plane Logan was rows of single pyramids in six flat colours, and its shopping centres and factories were pale slabs.
`logan/logan-model.js` (`?v=48`, patched in the bundle; about 18 KB bigger, 6 KB as it's downloaded) and no new data:

- **L-shaped houses:** about 55% of the city's buildings are now a main body and a wing under two hipped roofs that meet in a
  valley, in place of one rectangle. The wing is a second instanced mesh over the first so many buildings of each 2 km tile,
  sharing the tile's buffers, so plain buildings cost no more to draw and nothing more is held in memory.
- **Roof colours by suburb:** two sets of sixteen (established and newer), mixed by a rough guess at each suburb's age.
- **Solar panels from any height,** on the north side of the roof; sheds with low gables and clear sheets.
- **The big buildings' roofs** (shopping centres, factories, schools, units) are a mesh of their own (`block roofs`, a child of
  `blocks`), drawn as spans of sheet metal, as a flat roof with plant behind a parapet, or as a pitched roof. It carries two
  attributes in place of the normals and the night glow it doesn't need, so it is about 1 MB more on the graphics card.
- **No more speckled roofs from a height:** the building meshes now tell three.js they have a normal (straight up), so the
  shadow lookup is lifted clear of the roof.

What is generated and what is surveyed is in [`logan/README.md`](logan/README.md). The source of the patch is
`tools/logan/buildings-section.js`, put into the bundle by `tools/logan/splice.py`. Explore's input and loading order are not
touched. Checked in headless Chrome (software graphics) at 1280 x 800 and at phone size, on the high, medium and low settings,
by day and at night, over Woodridge, Marsden, Crestmead's factories, the Hyperdome and Yarrabilba; the two-finger test in
Logan held at the start and after 30 seconds. Not yet seen on an iPhone.

## Moorooka Square's corner from Ash's photos (6 December 2026)

Ash sent two photos of the Durack Street corner ("Update moorooka 3d shopping district building based on these photos"; "Don't use street
view, out of date"). Only those photos were used. Bundle patch, `moorooka-model.js` ?v=83 (ai-forge's `src/features/moorooka3d/square.ts` should get the same):

- **The brick pylon** carries every panel in the photo, top to bottom at the heights measured off it: the supermarket's green mark and
  "Woolworths" in white on the brick (the mark rises just over the top, as in the photo), BWS in three white rings, QML Pathology (white
  over pink), Moorooka Square Dental, a blank white panel, the blue P with its arrow, and Direct to boot. It had the dental, parking and
  boot panels and two blank ones.
- **The Medical Hub sign** on the Beaudesert Road band is the clinic's own: the blue cross with a red H and a stethoscope, MOOROOKA in blue
  over MEDICAL in blue and HUB in red, a little wider. The band of screens is grey, as in the photo (it was beige).
- **The wing's Durack Street side** was plain brick. It is now as in the photo: grey panels, a long window, the grey band of screens, and
  the Moorooka Skin Clinic and Moorooka Allied sign (same cross; SKIN and ALLIED in red).
- The centre's tenants board (`app.html`) lists the two clinics and QML Pathology too, at a smaller line height so it stays about as tall.
- **Taller and nearer the corner** (Ash, with a third photo: "the sign is taller and slightly closer to the intersection"; `?v=84`): the
  pylon stands 8 m over the footpath, above the canopy as in the photo (it was 6.5 m, level with it), 2.3 m wide (was 1.9), and 2 m
  further north, in line with the brick planter wall at the corner. Its panels keep the same order and proportions. The third photo also
  shows the second clinic is Moorooka Allied Health, so that is no longer a guess.
- **Turned to face the junction** (Ash: "A nudge more forward and rotate to face the middle of the intersection then polish the things around
  it to suit"; `?v=85`): the pylon stands about 1.2 m further towards the corner and turns to face the middle of the Beaudesert Road and
  Durack Street intersection (about 60 degrees from facing up Durack Street), so its signs read to traffic from every approach. Its foot
  sits in a low brick planter with shrubs front and back, like the planters along the frontage, and its top is capped in brick (it was open).
  It stands behind the "Moorooka Square" wall, clear of it, the signals and the footpath's brick back wall.

Cost: six small sign pictures (the clinics' at 896 x 256, the pylon's at 512 x 160 or less), drawn once when the centre is built; nothing per frame.

## Moorooka sharper on phones, and the lag checks less jumpy (6 December 2026)

Ash, with a screenshot of Moorooka Square on his iPhone: "Y blurry, make sharper or investigate if anti lag kicking in too early". It was
both: a phone draws at a fraction of its screen's resolution, and the checks that drop it to the light model were quick to fire and never
let go.

- **Sharper:** Moorooka's medium setting (what a phone gets) draws at 1.4 times the page size, up from 1.15 (`moorooka-model.js` ?v=86). The
  model's own guard, which steps the resolution down a quarter after 50 slow frames, now counts a frame as slow at 50 ms (it was 42 ms).
- **The checks in `townModelPair`** (Moorooka and Logan; Inverloch, with its own Graphics, keeps the old timings and thresholds): the light model steps up to the sharp one if it runs
  at 45 frames a second or better (was 55). The sharp one then gets 5 s to settle before 3 s are timed, and only under 30 frames a second
  sends it back to light (it was timed after 1.5 s, which is when it is still compiling and uploading, against 40). The every-30-second
  watch says it's hard going after three slow looks in a row under 28 (was two under 35).
- **Not for good:** a device the checks marked slow is tried sharp again after two days (`auto` in `an3d-<town>`). Choosing Smoother graphics
  in Settings still sticks until it is switched off.
- **For Ash, the version badge** in the bottom right also shows the graphics in use and the resolution while in a town, e.g.
  `9baf3ed · M 1.40x` (L, M or H). If a view looks blurry, that says whether it fell back to light (L 1.00x) or is on the sharp one.
- Two-finger test: Moorooka, Logan and Inverloch at phone size, and Moorooka again after 30 s; the move stick held each time.
- **Back to 1.15, the pylon sharper instead** (Ash, 6 December 2026: "A tiny bit laggy, i just wanted that sign quite a bit sharper";
  `?v=87`): medium is 1.15 times the page size again (the fairer checks above stay). The pylon's Woolworths, BWS and QML Pathology panels are
  drawn at full sharpness (they were at half) with heavier, bigger lettering: "Woolworths" bold with a dark edge so it holds on the brick,
  bigger BWS letters and rings, and PATHOLOGY in black weight.

## Striped cars, and back where you were after the phone reloads the page (6 December 2026)

- **Striped cars** (Ash: "In all the towns can you render 2% of the cars including parked cars like the one at 6 Beaudesert Rd. Different
  colours but a stripe. They should turn 20% faster and be 20% faster"; `townCar` in `app.html`): one parked car in fifty is drawn by the app
  instead of the model, in one of nine bright colours with a contrasting stripe down its middle, nose to tail (bonnet, roof and boot), and
  drives a fifth faster and turns a fifth quicker (`car.striped`). Which ones: those whose spot hashes under 2%, the same for everyone.
  Moorooka (79 of 3,790) and Inverloch list their parked cars in the town's data, which the traffic reads 4 s in (`T.carData`); Logan's come
  in pieces, so it looks round its places in two rounds and estimates the total from how often both find the same car (only a few there,
  from the pieces loaded at the start). All the waiting ones are baked into one shape and their glass into another (two draws whatever the
  number); one you come within 15 m of becomes a car of its own, as the golden car is (solid, and yours to get in). Moving traffic is not
  striped.
- **Back where you were** (Ash: "the game reset due to a refresh and didn't put me back where I was"): a phone that throws the page away and
  opens it again reports a fresh visit, not a reload, so it wasn't put back. Now, within 10 minutes at the town's plain address (not a
  link to a place, a race or a fight), you're put back too, with "You're back where you were.". Where you are is also kept on the device
  for 10 minutes in case the tab's own copy went with the page.

## Sharp again on a PC (6 December 2026)

Ash, on a PC: "There is an issue with the fuzzyness in the distance i think due to lag reduction. This previously worked better. I'm on pc
here so I'd expect very sharp. On phone objects in distance used to be sharper." Three things kept a PC drawing at less than its screen:

- **An old slow mark that never let go.** Marks made by the old, jumpy checks (before #1031) have no date, so the two-day retry didn't apply
  and the device stayed light (1.0x) for good. Undated marks are now let go once (Moorooka and Logan); Smoother graphics chosen since #1031
  is dated `auto: 0` and kept.
- **The model's own guard only went down.** After 50 slow frames it steps the resolution down a quarter, and nothing brought it back for the
  rest of the visit, so a hitch while loading left a PC soft. On a mouse-and-keyboard device it now steps back up a quarter at a time after
  10 s of smooth frames (600 under 22 ms), to the quality's own resolution (`moorooka-model.js` ?v=88, `logan-model.js` ?v=50). Phones don't
  step up (it would resize the view under a held thumb: see CLAUDE.md).
- **Moorooka's high setting** draws at up to 2x the page size, as Logan's does (it was 1.5x), for a PC with a sharp screen.

## A love potion at Inverloch's chemist; one at a time (6 December 2026)

Ash: "I want to be able to buy a love potion at the Inverloch chemist. Same as moorooka. After use it should disappear. Max 1 in inventory.
Destroy after use."

- **Inverloch's pharmacist** stands 2 m out from the middle of TerryWhite Chemmart's front, facing the street (`T.invChemist`, worked out
  when the town centre is built), and sells the same love potion as Moorooka's. `townLocals` takes Inverloch's one-person list; the locals'
  news (helicopters, planes, the possum, the golden ones) stays Moorooka's.
- **One at a time, gone once used,** in both towns: the pharmacist won't sell a second while you have one ("Use it first"), Emotes shows
  "Love potion" (no count) only while you have it, and giving it takes it away. A device that had several before keeps just one.

## Moorooka: streets to their real kerbs from the LiDAR, footpaths where the photo has them, fences out of the paths (12 December 2026)

Ash, 12 December 2026: "go through the moorooka model and look for errors. Things like roads that don't make sense, road lines
that need connecting, fences on footpaths, footpaths missing, businesses not yet added. Use lidar for the road. If you do a piece of
road check it and make sure it looks correct". The tools are in `tools/ground/lidar/` (see its section in `tools/ground/README.md`).

- **Streets drawn too wide.** Most local streets were drawn at 52% of their road reserve (up to 10.6 m), not measured. The 2019
  LiDAR ground (Brisbane 2019, 1 m, Queensland's elevation service) shows each kerb as a gutter with a step up beside it.
  `road_fit.py` finds the gutters along every street (cross-sections averaged over 12 m) and keeps a side only where the aerial
  photograph shows verge (grass, a path, a driveway) between the real kerb and the model's along most of it. 71 stretches of 51
  streets were 1.5 to 3 m too wide on one side (Kipling Street 2.2 m on its east side, La Monte Street 3 m, Goodwin Terrace 2 m) and
  are brought in to the LiDAR's kerb (`lidar_streets.py`): 16,450 m2 of asphalt is verge again (grass, or concrete where a driveway
  crosses it), 185 parked cars moved in to the new kerb, the footpaths stay where they were, and the kerb points with asphalt behind
  them are checked again (`kerbOff`). The other kerb and the junctions are as they were (the centre line tapers back over 12 m).
  Checked on each street's LiDAR and photo, and in the model (Kipling, La Monte, Goodwin, Bramston).
- **Bramston Street ran into Fernvale Road.** It ends in a turning circle short of Fernvale Road (a bank with trees between them in
  the LiDAR and the photo); the model drew a junction there, and the street 2 m north of where it is and 10.6 m wide. It now ends at
  its turning circle, 8 m wide on its real line, with grass where the junction was (`bramston_end.py`).
- **Footpaths.** They were laid by rule (the wider verge's side of a local street), so many were on the wrong side, or along the
  property line under the front fences. `footpaths_photo.py` reads the aerial photo across every verge, from the kerb to the
  property line (council's lots), in 40 m stretches: where the photo has a footpath for 60 m or more and the plan has none, a 1.3 m
  path is laid at the photo's distance from the kerb (8.9 km, 115 stretches, on 77 streets); where the plan has one and the photo
  has open grass and no paving across the whole verge, it is grassed over, keeping every driveway and front path that crosses it
  (8.8 km, 195 stretches, 86 streets). Where trees, shade or cars hide the verge nothing is changed. Each side's path distance in
  `town.json` (footpaths: the far view, the walkers and the street lights use it) is set to match (148 sides). Kipling Street had
  its path on the west side: it is on the east, as in the photo.
- **Fences in footpaths** (`fences_off_paths.py`, after the above): a fence with path paving on both sides of it, where the paving
  runs along the street: 10 house fronts moved back onto their lots to just behind the path (8 more are left: the house is right
  behind), one low front fence from the backyards file taken out, and 42 boundary fences cut back out of the path.
- **The ground pictures** (`detail/`, `ground.webp`, `ground-2k.webp`, `ground-1k.webp`: what shows from further off and while the
  plan loads) are repainted where the plan changed, each pixel from its nearest unchanged pixel of the same kind
  (`ground_sync.py`), and saved no bigger than before.

Not changed: the main roads (Beaudesert, Ipswich, Fairfield, Evans and the rest of class 0 and 1, and the one-way carriageways),
whose medians and lanes were drawn from the photo before; streets the LiDAR shows too narrow (often a parking bay or a driveway
apron, not the street); turning circles at the end of other courts (the model draws a round end, not a bulb).

## Moorooka: businesses that weren't in the model yet (12 December 2026)

The same request (Ash, 12 December 2026: "businesses not yet added. ... Use street view and or lidar if improving a business").
The candidates were OpenStreetMap's shops and offices in Moorooka that no `MOO_FRONTS` entry named. Each was looked up on Google
Maps (still trading, where it is) and then in Street View (August and September 2026) for where its sign is and what it looks
like. Its wall is the one `tools/ground/shop_wall.py` picks for Google's point. Added at the end of `MOO_FRONTS`, so every other
front keeps its place:

- **Omoda Jaecoo, 1014 Ipswich Road:** the navy band with both names across the showroom's glass, the navy totem by the footpath,
  and its yard (cars, bollards, flags). Ipswich Road runs off at an angle to its front, so the yard's front (where the footpath
  starts) goes from 21 m out at its north end to 33 m at its south end, read every 2 m from the ground plan.
- **Fire Service Professionals, 952 Ipswich Road:** its long red board, kept under the low eave.
- **COM-PAK, 999 Ipswich Road:** its white band, next to the tattoo studio.
- **Brisbane Mowers and Power Equipment, 1019 Ipswich Road:** the north end of the Pro Honda building has its navy board; Pro
  Honda's band stops where its own front does.
- **Redspot Car Rentals, 1015 Ipswich Road:** its office at the back of the yard between Brisbane Mowers and Pedders, and its
  white sign by the driveway.
- **Go With The Gecko, 1057 Ipswich Road:** the hire yard's red band.
- **Moorvale Pharmacy** is in Ranchhod Arcade (201 Beaudesert Road): it's on the arcade's board, its lines a little closer so the
  board stays the same height.

Left out, as nothing on the street names them in Street View: Playful Paediatrics (a house at 94 Beaudesert Road), the Play
Matters Toy Library (the hall at 112 Vendale Avenue) and Ezy Decking (991 Ipswich Road). Cash Converters (124 Beaudesert Road)
has left Moorooka. Hey Moorooka's list, which is built from the model, goes from 362 businesses to 368.

## Moorooka: the centre lines join up, street ends out of buildings, car parks that were grass, things off the footpaths (12 December 2026)

Ash, 12 December 2026, after the morning's fixes: "keep going!" (the same request: "roads that don't make sense, road lines that
need connecting, fences on footpaths, footpaths missing, businesses not yet added").

- **Centre lines** (`moorooka-model.js ?v=89`). A street's dashed centre line was drawn piece by piece: it stopped 4 m short of each
  end of every piece of the street, so it broke at every side street; a piece under 20 m had none; a piece narrower than 6.5 m had none
  even with lined pieces either side (26 streets had a gap like that, Hansen, Vale and Forest Streets among them, from the morning's
  narrowing). The pieces of a street that run on from one another (same name, and less than 35 degrees off straight) are now one
  line with its dashes evenly spaced along the whole street, carried over a narrower piece (5.5 m or more) that a lined piece runs
  into. A side street that ends at the street no longer stops its line; a crossing still does (a street that goes on past it, or two
  that end at the same point from either side), so the box of a crossroads stays clear. Checked from above at T junctions on Mayfield
  Road, Hansen and Vale Streets, a crossroads of equals (Cracknell Road and Shaftesbury Street), Beaudesert Road at Durack Street and at
  Mayfield Road, and Evans Road at McCarthy Road (its divided carriageways now have their lane lines).
- **Street ends in buildings** (`tools/ground/lidar/road_ends.py`): a sweep of every dead end whose rounded end runs into a building.
  Six came back 1 to 6 m to clear it (Playfair Street's end was in the garage at its turning circle, Tees Street's in the
  townhouses, a lane off Somerset Street in the last house; Dexter and Abel Streets too). Jaybel Street, Salisbury, ran on 26 m past
  its turning loop, through a car park and into a factory: it ends at the loop's island now. A service road from Beaudesert Road
  ran 40 m across a sports ground and through the club's shed; the photo and the LiDAR show grass, so it is a 6 m driveway and the rest
  is grass in the plan.
- **Car parks drawn as grass** (`tools/ground/lidar/car_parks.py`): a sweep of the plan against the aerial photo for grass where the
  photo has asphalt and no building. Of the 36 biggest patches, 18 were car parks or yards by eye (a new-car storage yard in Salisbury,
  hotel, pub and works car parks, a wrecking yard, a caravan yard, car yards on Ipswich Road): 37,800 m2 of grass is asphalt now,
  closed over the parked cars and filled in, leaving what the photo has green. Earthworks along the railway, a dirt lot and a
  trotting track were left.
- **Things on the footpaths** (`tools/ground/lidar/things_off_paths.py`): 20 letterboxes moved to just behind their path, 7 wheelie
  bins onto the verge, 19 trees whose trunks stood on a path onto the grass beside it, and 4 shrubs taken out (two on a path, two in
  the road). Nothing stood on a road otherwise: no trees, parked cars or fences, and no parked car on grass or a footpath.
- **Checked and left:** no street the photo doesn't back up except the sports ground's (tree-covered streets show in the LiDAR);
  McCarthy Road's east side ends short of Evans Road, and it does in the photo (a grass island between them); buildings 1 to 2.7 m
  over a road's edge (awnings and narrow lanes, mostly) were left.
- **Two car yards** on Ipswich Road from Google Maps and Street View: OzCar Moorooka (1210) and Brizzy Car Guys (1065), with their
  yards' cars and flags.

The ground pictures (`detail/`, `ground*.webp`) are repainted where the plan changed (`ground_sync.py`) and saved no bigger than before.

## Moorooka: more car parks that were grass, and Tarragindi's two rows of local shops (12 December 2026)

Ash, 12 December 2026, in the afternoon: "more updates" (the same sweep again).

- **Car parks drawn as grass, the rest** (`tools/ground/lidar/car_parks.py`, the second list). The morning's pass took the 36 biggest
  patches of grass that the photo shows as paving. This one went through the other 153 (down to 250 m2), leaving out those within 40 m
  of the railway (earthworks), bare earth and the ones mostly green in the photo, and checked the 86 left by eye on the photo: 51 were
  car parks, car and truck yards, wrecking yards and works yards. 28,600 m2 of grass is asphalt now, closed over the parked cars
  the same way. Driveways along a building, sports courts and patches under trees were left; so were five where the photo has a
  building the model hasn't (a shed, houses).
- **Businesses that weren't in the model** (Google Maps, December 2026: a search of the model's square for 60 kinds of business,
  set against the fronts the model has; what was missing checked on Street View):
  - the Windmill Street shops, Tarragindi (96 to 106): Georgies (burgers and seafood), Your Hairdresser, L.P.O. (the old newsagency,
    a wine bar now), Windmill Grocer, Professionals Style Real Estate and Tarragindi Hot Bread on the corner, under an awning along
    the front;
  - the Cracknell Road shops, Tarragindi (212): BNE Baracca, the old trophy shop (no name), Ochre Organic Grocer, Affinity Hair, The
    Local Agent and SkinSpirit Day Spa, on a fascia along the wall (the model's two buildings reach the kerb here). The two
    buildings are shops in the model now (`MOO_STYLE`), not houses: their window hoods poked through the shopfronts;
  - Storage King, 148 Evans Road, Salisbury: its blue name high on the front.
- **Checked and left:** business parks along Station Road, Yeerongpilly, and office suites, home businesses and the like; Moorooka
  Square's shops (Ash's photos, not Street View); and a few whose sign couldn't be read on Street View yet (the Rocklea Hotel's name
  sign, Boxpark on Railway Parade, the Workstores on Toohey Road, whose building has Bailey Print Group's sign).

The ground pictures are repainted where the plan changed and saved no bigger than before.

## Moorooka: 74 houses and buildings that weren't in the model, sheds drawn twice (12 December 2026)

Ash, 12 December 2026, late afternoon: "more more! :)".

- **Buildings the photo has and the model hasn't** (`tools/ground/lidar/missing_buildings.py`). The model's buildings are the
  State's outlines, and what has been built since was missing: new houses in old yards, units, a big shed on Fairfield
  Road, a factory in Salisbury. Microsoft's Global ML Building Footprints (ODbL, from imagery to about 2024) were set against the
  model's buildings: 205 footprints of 40 m2 or more and 2.5 m or taller had less than a fifth of them under a model building. All 205
  were checked on Queensland's latest aerial photo. 116 straddle the model's edge (the model leaves out buildings across its edge,
  so they stay out), and 15 aren't a building now (lots where the house has gone, grass, car parks, yards of containers or wrecks, a
  station footbridge). The other 74 are added after the model's own buildings, so none of those changes its place or its colours:
  the outline from the footprint, the eave its height less 0.6 m (2.6 m at least) above the LiDAR ground, a pitched roof, its colour
  from the photo. A shed, a water tank, a tree and 16 pieces of fence that stood inside them came out. `meta.sources` in town.json
  names Microsoft's footprints alongside the State's.
- **Sheds drawn twice** (`tools/ground/lidar/tidy_overlaps.py`): eight small sheds were in the State's outlines twice, one after the
  other, one grey and one in its roof colour, so the two roofs flickered. The grey copy keeps its place in the list (a building's
  place sets its random colours) but sits 10 cm smaller and 30 cm lower, inside the other.
- **Yard things inside buildings**: 26 shrubs, 22 garden fences and a bin that the yard maker had put 0.5 m or more inside a building
  are gone (yard things are seeded by where they stand, so the rest look the same).
- **Checked and left:** Yeerongpilly Green's newer shops (Street View there is from 2022, while it was being built, so there is no
  way to place each shop yet); the Rocklea Hotel's name sign (Street View wouldn't load clearly); a house whose back room the model
  had and whose front it hadn't now overlaps that room, as the real house does.

## Moorooka: 91 more pools from the photo, and a tarp that was a pool (12 December 2026)

Ash, 12 December 2026: "more!".

- **Pools** (`tools/ground/lidar/pools_more.py`). Pools are the one thing on Moorooka's ground read off the aerial photograph, and
  the first pass had found 336. A sweep of Queensland's latest photo for pool water (two colour rules: the blue, and the pale
  turquoise the first pass missed) found 205 blobs more than 4 m from any of the model's pools. Each was checked by eye: 120 are
  pools (blue tarps, shade sails, blue roofs and sports courts were left out), 91 of them inside the model. Each was measured on the
  photo at 0.1 m (grown out over the same colour to its edges) to its length, width and angle; one that fills under 80% of its box
  (oval, kidney, freeform) is a rounded pool. They go in `yards.bin` like the others, with the 0.8 m concrete surround on lawn.
  The clothes lines (21), trampolines (6), outdoor settings, barbecues, sheds, a cubby and three dogs that the yard maker had put
  where a pool is (1 m round it) came out, and a tree standing in one.
- **Not a pool:** of the model's pools with no water found near them, all but one are there (in shade, or a paler blue). That one,
  in a wrecking yard on Station Road, is a blue tarp, and it's gone.

The ground pictures are repainted where the plan changed and saved no bigger than before.

## LiDAR in Moorooka and Inverloch (12 December 2026)

Ash: "check if moorooka and inverloch models already have lidar or not. I want the lidar to work like it does in logan". Neither
had it. Both now have Logan's LiDAR button (the dots, key 0): a 600 m square of LiDAR ground where you are, in place of the model,
with the town round it, from `lidar/lidar.mjs` (its README has the detail).

- **Moorooka:** Queensland's 1 m LiDAR ground (Brisbane 2009, 2014 and 2019), live, coloured by the latest aerial photo, by height
  or by change, as Logan's. In the What's here card (`moorooka/council/council.mjs`).
- **Inverloch:** Geoscience Australia's 5 m LiDAR ground, live, drawn a point a metre on a smooth curve, coloured by height or by
  the latest Satellite picture. Victoria's 1 m LiDAR and Vicmap's aerial photos are licensed, so it isn't as sharp as Logan's. In
  the Satellite module (`inverloch/eo/eo.mjs`) and its list. Its heights are drawn 1.5 times, as the model draws its ground.
- **The models** draw the points and cut themselves away in the square: `setPoints` and `setCut`, patched into the built bundles by
  `tools/lidar/model_lidar.py` (`moorooka-model.js ?v=92`, `inverloch-model-v73-1622cfcf.js ?v=74`). Run it again after a rebuild.
  Unlike Logan's cut, the vehicles stay (the car you drive shares their paint), as does anything the app moves about, but the app's
  still parts go with the town (Inverloch's clock among them).

## Moorooka: footpaths from OpenStreetMap (12 December 2026)

Ash, 12 December 2026: "The footpaths all over moorooka need work plz", and "Lidar by itself isn't enough to build proper
footpaths. It isn't good enough to distinguish grass from concrete. Is there a better way you can make paths accurate?"

- **Where they come from.** OpenStreetMap has many of the area's footpaths mapped by people: each path a line on its own side of
  the street, joined up round the corners, and many streets tagged with which sides have none. Its lines sit about 2 m south of
  the model here (an offset in the imagery they were traced from; the model's streets fit the council's lot lines to 0.3 m), so
  they are moved onto the model first, by a smooth shift worked out from OpenStreetMap's streets against the model's.
- **What changed** (`tools/ground/lidar/footpaths_osm.py`). On the 102 km of street side where OpenStreetMap has a path, the
  old strips laid by rule are grassed over and OpenStreetMap's path is drawn in the ground plan: straight and parallel to the kerb
  at its mapped distance (smoothed over 30 m), inside the verge, 1.3 m wide (shared paths 2.5 m), round the corners on its own
  line, on grass only, so driveways, front paths and paved shop fronts that cross the verge stay. On the 34 km it says have none,
  the old strips are grassed over. Concrete left lying loose in those verges (an old path's stub between two driveways) is grass
  too. In all, about 77,000 m2 of path drawn and 52,000 m2 of old strips grassed. Each side's path distance in `town.json`
  (footpaths: the far view, the walkers and the street lights use it) is set to match: 765 sides, and 120 set to none.
- **Bramston Street's old corner.** The curved path left behind where Bramston Street used to meet Fernvale Road (the junction came
  out this morning, see above) is grass, and Fernvale Road's path runs straight past.
- **Not changed.** Most of Moorooka's own local streets aren't mapped in OpenStreetMap yet (116 km of street side), so their
  paths are as they were. So are a one-way carriageway's median side and paths away from the streets (parks, schools).
- **The ground pictures** are repainted where the plan changed (`ground_sync.py`) and saved no bigger than before.
- **Credit:** OpenStreetMap (c) OpenStreetMap contributors, ODbL, in `town.json`'s sources and the app's About text (with
  Microsoft's building footprints, added earlier today).

## Inverloch's satellite layers on the bare ground, and the LiDAR card folding away (12 December 2026)

Ash: "Check how lidar and sat works in inverloch. feels buggy". The pictures on the Layers button (the Satellite button until #1147, the same day: satellite, heat, moisture) are laid
on the model's ground, and in town the roads, paving and buildings stood over them, so a layer barely changed anything there. Now,
as Logan's, the model goes while one is on in Free view and comes back in Explore, when the layer goes, or while the LiDAR is on:
`setBare` in `inverloch-model-v73-1622cfcf.js ?v=75` (`tools/lidar/model_lidar.py`), used by `inverloch/eo/eo.mjs`. On a phone, the
LiDAR card's options fold away going into Explore. The satellite picture is Sentinel-2's 10 m, so it's soft from close up.

## Moorooka: footpaths redone cleanly (12 December 2026, evening)

Ash, after the OpenStreetMap footpaths went live: "Lots of issues with broken paths or don't look correct" (a path in a grass strip
too narrow for it by the motel on Ipswich Road, a wavy path with blobs round the Koala Road and Vendale Avenue roundabout, a path
that jogged sideways before a corner), "Yes" to using the aerial photo for streets OpenStreetMap hasn't mapped, and of the ground
plan's own paths, "plz don't make paths just from this. They are super messy". `tools/ground/lidar/footpaths_osm.py` (its notes
say how) now runs from the plan as it was before the first OpenStreetMap pass:

- **Verges rebuilt** wherever the path is known: grass from the kerb to the property line, the path drawn on it, and only real
  driveway crossovers (with a driveway behind them) and paved verges kept. The old strips, stubs and bars go.
- **Corners** are a smooth curve from one street's path to the next, not OpenStreetMap's own corner line eased in (which made the
  jog). OpenStreetMap's crossing stubs, paths round roundabouts and short connectors aren't drawn any more (they were the bars).
- **The photo** for streets OpenStreetMap hasn't mapped: paths on 3.5 km where it plainly shows one, grass on 12.8 km where it plainly
  shows none. Under street trees and shade it can't tell, so most of those streets (68 km of street side) are left as they were:
  no paths are made from the plan's own strips.
- Loose concrete bits under 8 m long lying in a verge (not part of a driveway) are grass, and round every junction reworked.
- In all, on 102 km of street side with OpenStreetMap's path, 34 km it says have none, and 20 km read from the photo: about
  100,000 m2 of path drawn and 96,000 m2 of old strips grassed; `town.json` footpaths set to match (782 sides, 127 to none).
- The ground pictures are repainted where the plan changed, no bigger than before.

## Inverloch's roads: one black asphalt, proper lines, no grey islands (12 December 2026)

Ash: "Fix the roads in Inverloch. Proper lines", then "Remove this grey stuff that is out of place, should be black road. There are
also these random lines on roads where roads connect or meet".

- **The town centre's bitumen is the model's asphalt.** `townModelGuests` used to lighten the block's bitumen to a "weathered grey"
  from the street photos and gave it a speckled grain picture, so A'Beckett and Reilly Streets in the town centre were a grey patch
  with a line across the road where they met the model's streets. It's now the model's `ROAD_ASPHALT` (`INV_ASPHALT`), no grain, the
  model's roughness, and it still darkens in the rain with the rest.
- **The town centre's centre lines are the model's:** 3 m every 12 m, 0.32 m wide, its white (`INV_DASH_EVERY`, `INV_DASH_WIDTH`,
  `INV_LINE`), counted along the whole street so the rhythm carries on into the model's streets. They were 0.15 m wide every 7 m.
- **The model, `inverloch-model-v74-80e31f28.js`** (ai-forge `claude/inv-proper-roads`, pull request 87 into
  `claude/inverloch-combined`; before it, a build from combined with `tools/lidar/model_lidar.py` is byte-identical to v73):
  - the three small paved (grey) islands at the Esplanade Hotel junction are road, the whole gap each stood in filled with asphalt;
    the two planted islands stay;
  - a skin under each street's last 14 m where it meets another (6 cm under, uncut), so the gaps and steps between streets cut
    against each other show asphalt, not pale ground;
  - centre lines stop 6 m short of a junction, so no dash runs into it at the angle of the street's last bend.

## Inverloch's footpaths: carried on past the town centre (12 December 2026, night)

Ash: "Also fix the footpaths, and pavements in Inverloch". The town centre round the clock (`TOWN_BLOCK`) lays its own footpaths, 4 m
of concrete from each kerb, and they stopped dead at its edges, against grass: west on A'Beckett Street by Alma Street, east by the
Esplanade Hotel, and north on Reilly Street. The model's own streets had no footpaths, and its mapped paths were mostly gravel, so the
path along the shops by the hotel was a brown strip with grass between it and the road.

- **The model, `inverloch-model-v75-06cde45e.js`** (ai-forge `claude/inv-footpaths`, pull request 88 into `claude/inverloch-combined`,
  merged as a692d77; a build from combined is byte-identical, then `tools/lidar/model_lidar.py`):
  - A'Beckett and Reilly Streets have a footpath each side, their whole length, as the town centre's: a kerb rising 7 cm over 20 cm
    from the road's edge, then 4 m of the same concrete (`0xc9c1b2`), its last 30 cm easing down to the ground. They're laid through
    the model's pavement coverage once the streets are, so they stop at every street they meet and at the town centre's edge (where
    the town centre's own footpaths take over), and driveways and paths are cut to them. None through a building or a house.
  - A mapped footway running beside them (within 5.5 m, the same way) is left out, and the footpath reaches over where it was: by
    the hotel, one paved way from the kerb to the building.
  - Every path within 260 m of the corner of A'Beckett and Reilly Streets is that concrete, not gravel.
- Only the two shop streets get footpaths. Other streets keep their mapped paths, now concrete in the town.

## Inverloch's memory on a phone (13 December 2026)

Ash: "Inverloch is slightly laggy, what is using mem". Measured at iPhone 13 size at medium quality (what an iPhone runs), with
tracking of every WebGL buffer and texture and Chrome's sampling heap profiler. Before:

- Graphics memory about 260 MB: textures 174 MB (the designed ground's nine 1024 px blocks 60 MB, the town centre's 2048 px close-up
  picture 27 MB, the whole-town ground picture 23 MB, the 2048 px shadow map 32 MB, the town centre's signs and pictures about 30 MB),
  shapes 70 MB (buildings 26 MB, the town centre 10.5 MB, terrain, roads), the screen 15 MB.
- The page's JavaScript 121 MB, plus 96 MB of shape arrays: the collision map 23 MB, and 34 MB of the town centre's geometry bags,
  kept after they'd become meshes.

Changed (the page's process 538 -> 451 MB, graphics textures 174 -> 141 MB):

- **The model, `inverloch-model-v76-792edb36.js`** (ai-forge pull request 89 into `claude/inverloch-combined`, merged as 098de1b; a build
  from combined is byte-identical, then `tools/lidar/model_lidar.py`): the designed ground's blocks and the close-up pictures let go of
  their decoded picture once it's on the graphics card (a lost context rebuilds the model anyway), and a phone holds the 4 nearest
  designed-ground blocks, not 9. iOS doesn't report its memory, so an iPhone counted as roomy.
- **`app.html`:** the town centre's geometry bags give up their numbers once they're meshes (`SPENT` in `done`). The town stays alive,
  and every bag with it.

Still there if it's still laggy: about 1.2 million triangles in about 280 draws a frame at medium (buildings 437,000, terrain 350,000,
the town centre 272,000, roads 175,000), and the shadow map.

## Inverloch: people out walking (13 December 2026, night)

Ash: "Does it use a lot of memory to make the people walk around? If not much at all do that". **`inverloch-model-v78-13cee243.js`**
(ai-forge pull request 91 into `claude/inverloch-combined`, then `tools/lidar/model_lidar.py`): about two in three of the model's people
(life.ts `addPeople`) stroll 3 to 9 m and back (2 to 5 m on the jetty) at 1 to 1.45 m/s, along the footpath, the jetty, or any way on
the sand and grass, each stretch checked at five points against where they may walk and halved until it fits. Memory: about 40 bytes
a person. The cost is per frame: their two instance matrices, moved 30 times a second at most.

## Inverloch: the hotel junction's islands in black road, the paved ones back (13 December 2026, night)

Ash, at the junction by the Esplanade Hotel: "Make the road bit all black, there is extra grey at the road level. Also add back the
grey block that was removed recently".

- **The model, `inverloch-model-v77-4759554a.js`** (ai-forge pull request 90 into `claude/inverloch-combined`, then
  `tools/lidar/model_lidar.py`): every island's gap is filled with the carriageways' asphalt 1.5 cm under them (`fillIslandGaps`,
  `ISLAND_GAPS` from `scripts/inverloch/junction_islands.py`), so the ground's grey no longer shows in the 0.45 m between the asphalt
  and a kerb; and the three small paved islands are kerbed grey blocks again (made road on 12 December, v74).

## Moorooka: roundabouts redesigned, path ends joined up (12 December 2026, night)

Ash, of the Koala Road and Vendale Avenue roundabout by Moolabin Park once the clean redo was live: "That's bad. If paths are all
over the place like this, wipe it typically with grass and create a path that makes sense connecting them in a way that feels
correct. Dont use lidar for this as it's too inaccurate." `tools/ground/lidar/footpaths_osm.py` now does this, after drawing
everything else:

- **Each of the 13 roundabouts is designed as a whole** (the rings in `app.html`'s `MOO_RINGS`). Within 20 m of its outer kerb, all
  paving on street land is grass (paving 4 m or more across, like a forecourt, stays, and so do the islands). Each street side's
  path, as drawn just outside that, is carried in and round the corner to the next street's, following the kerb, easing from one
  street's distance to the next's and kept inside the verge. A side with no path gets none: the path from the side that has one
  goes about halfway round the corner and turns in to the kerb, where people would cross.
- Driveways that reach the property line there get one clean crossover each, 3 m wide, straight to the kerb (not a car park's or
  a yard's long edge).
- The park paths that meet a roundabout (Moolabin Park's, by Koala Road) are drawn again, straight in to the footpath.
- Paths across a ring's middle go; a concrete apron round a mini roundabout's middle stays.
- **Path ends at junctions joined up:** a path end within 20 m of a junction that doesn't meet another path now runs straight on,
  up to 12 m, to the next path or the kerb (401 of them). They're drawn after the tidy, so a new piece never cuts an old path into
  bits the tidy would take, and never into a roundabout.
- Nothing is read from the LiDAR: the paths come from OpenStreetMap and the photo, and follow the model's own kerb.
- About 2,700 m2 wiped and 2,250 m2 of path drawn round the roundabouts; the ground pictures repainted, no bigger than before.

## Moorooka: Andrew Avenue and Pope Street as a plain crossroads, and no car park at the Clifton Street hall (12 December 2026)

Ash, with a screenshot of a junction: "Neaten up things like this by inferring correctness. Moorooka. The road intersection is ugly".

- **Andrew Avenue and Pope Street** (`tools/town/moorooka_junction_box.py`, town.json). OpenStreetMap draws it as a divided road: a
  carriageway each way round painted islands, Pope Street joining each by its own short link. town.json had all ten pieces as 7.2 m
  two-way streets, so the model drew a centre line down each, crossing at angles in the middle of the junction, and the links never
  joined one side of Andrew Avenue to the other. It is now four arms meeting where the two streets' lines cross, each as wide as the
  street it carries on from, with its footpaths. The six spare places in the street list are left empty (no points), so no other
  street's place moves. The ground plan already drew a plain crossroads there.
- **Andrew Avenue and Prior Street** is drawn the same way in OpenStreetMap, but its pieces are already one-way 4.6 m carriageways
  with no centre lines and look right, so it is left as it is. The other small loops in the street list are real islands (Homestead
  and Woodlea Streets, Currey Avenue and Fegen Drive) or main-road junctions, also left.
- **Clifton Street at Franklin Street** (`tools/ground/lidar/phantom_asphalt.py`, the ground plan and pictures): a 1,754 m2 asphalt
  wedge on the south side, as if the hall stood in a car park, is lawn; the photo has the hall on grass with a garden and a sandy
  yard. It came from the first ground plan.
- Still to look at: a sweep for plan asphalt off the streets where the photo is mostly green found 292 patches of 200 m2 or more.
  Many are backyards and rings round houses painted as asphalt; some are car parks under trees, so each needs checking on the photo.

## Moorooka: centre lines on the narrow streets too (13 December 2026)

Ash: "Some roads are missing their painted white lines", "Moorooka was missing lines". The model drew a street's dashed centre line
only when one of its pieces was 6.5 m wide or more, so the 33 half-chain streets brought in to their real width (about 6 m: Kiltie,
Ellen, Carson, Coin and Hansen Streets, Radburn and Cam Lanes and more) had none, nor did some 6 m stretches of Fernvale, Toohey
and Evans Roads. Now any street the model marks (5.5 m or more) gets its line; lanes under 5.5 m still have none
(`tools/ground/moorooka_lines.py`, `moorooka-model.js?v=93`).

## Moorooka: yards that were painted as asphalt (13 December 2026)

Ash said "Yes to 290 spots": the patches where the ground plan had asphalt off the streets but the aerial photo is mostly green.
A sweep found 291 of them over 200 m2, and each was checked on the photo:

- **Most are real** and stay as they are: industrial yards, car parks, depots, the railway.
- **65 are yards, gardens and rings** that the first plan painted round houses, halls, churches and unit blocks (roof edges and
  their shadows read as asphalt). These are now grass (`tools/ground/lidar/phantom_asphalt.py`, `PATCHES`).
- **How each 0.2 m is decided** inside a patch:
  - mown lawn in the photo is lawn;
  - asphalt or concrete in the photo stays paved;
  - where the photo can't tell (tree canopy, shade, within 2.2 m of a building) it's lawn in a yard. In a works yard it takes the
    nearest ground the photo can see, so a drive or a car park under a tree stays paved.
- **What stays paved is tidied** into real shapes, so a drive stays and roof-edge scraps go.
- In all, about 55,000 m2 of asphalt is now grass. The ground pictures are repainted to match.

## Moorooka: the rest of the street sides' footpaths (13 December 2026)

Ash asked for Moorooka's remaining street sides to be done (about 116 km). Before, `tools/ground/lidar/footpaths_osm.py` read the
aerial photo a stretch at a time, and under street trees and shade it often couldn't tell, so those sides were left as they were.

- **A side is now read as a whole** where the stretch-by-stretch reading can't tell (`infer_side`). A footpath is laid along a whole
  side as one thing, so the tool looks at every row of the photo it can see clearly (not shade, tree canopy, cars, roofs or
  driveways). It asks where a pale band 0.8 to 2.8 m wide lies, and at what distance from the kerb it lies most often.
  - **A path** along the whole side when that band shows on a fifth or more of the rows it can see. On the sides OpenStreetMap has
    mapped, this was right 92% of the times it called a path.
  - **Grass** when 20 m or more of the side can be seen, it's mostly mown grass and the band is on under 8% of it. This was right 34
    times in 36.
  - **Anything else** is left as it was.
- **What changed:** 122 more street sides have a footpath (about 11 km), and 29 sides are grass (about 4.5 km). About 52 km of street
  side still can't be told from the photo and is left as it was.
- The ground pictures are repainted to match (`ground_sync.py`).

## Graphics on Auto, in every town (13 December 2026)

Ash, 12 December 2026: "Graphics should be auto up down monitored by the phones performance. There should be a setting to forcefully
override the auto", and "I should be able to see in settings what my graphics are on as determined by the auto". In `app.html`,
`townModelPair` (the comment headed "Graphics, Auto or fixed"):

- Auto moves the **detail** (the Low, Medium or High model) by how smoothly the device runs: it counts the frames 2 s at a time. Slow
  three looks running (under 27 a second) with the sharpness already at its lowest (in Inverloch, five), it steps down, and stays off
  that level on this device for two days. Quick for 12 looks of moving about (51 or more, about 30 s) at full sharpness, it steps up. A step that needs a second
  model beside the first (any step up on a phone, every step in Logan on a phone) waits for the next visit; Inverloch's Low and Medium
  change in place. Nothing changes while a stick or key is held. What Auto settled on is remembered per device (`an3d-<town>`, `aq`), so
  the next visit opens straight on it. A town that closed by itself on a level (the crash note) keeps Auto off it for a week.
- The **sharpness** (pixels drawn) is each model's own: Inverloch's already went both ways; Moorooka's and Logan's only went back up on a
  computer. `tools/town/sharpness.py` makes them go back up on a phone too, waiting longer before each raise after a drop, holds both still
  while `window.anResLock` is set, and hands Explore Moorooka's scene (`lgDebug`). Run it again after a rebuild of either model, and
  raise their `?v=` in `app.html` and `beta/app.html` (`moorooka-model.js ?v=95`, `logan-model.js ?v=76`).
- Settings > Time and graphics > Graphics: Auto, or Low, Medium or High held, and a line saying what it's on now and how sharp, kept
  up to date while Settings is open. In Logan on a phone a held level is from the next time Logan opens, with a Reopen Logan now button.
  Inverloch keeps its Detail preset (and Ultra, and the frame-rate target), which takes effect when Inverloch reopens.
- Logan on a phone goes up to High, its lighter phone High (`tools/logan/phone_tune.py`, pull request #1172).
- This replaced Smoother graphics, the slow mark and its two-day retry, and Logan on a phone always opening on Low. Everyone starts on Auto
  once (`gv: 2`).

## Moorooka: footpaths that carry on along the street, and things off the new paths (13 December 2026)

Ash: "Continue". After the overnight pass, about 52 km of street side still couldn't be read from the photo (trees and shade) and
was left as the first ground plan had it: paths broken into short pieces, wandering in and out, or none.

- **Each of those sides now takes after its street** (`footpaths_osm.py`, the context pass). A footpath runs on along a street, so
  a side nothing could read takes after the next piece of the same street on the same side (same name, carrying straight on at a
  shared end). Tested on the sides whose answer is known:
  - a path when the next pieces have one (right 93% of the time);
  - grass when they have none and the street's other side has none either (89%);
  - with no next piece known, a path when the other side has one (81%).
  - Sides decided this way count for their neighbours, so a run of them between two known pieces fills in. Anything else is left.
  - The old plan's own strips turned out to say almost nothing (on known sides, "no path" in the old plan had a real path 54% of
    the time), so they aren't used.
- **What changed:** 333 more sides have a path (about 31 km), at the distance from the kerb of the street's known pieces (or its
  other side), kept inside the verge, the verge rebuilt like any known side's (grass, real crossovers kept); 52 sides are grass
  (about 4 km). 175 sides (17 km) still can't be told and are left as they were.
- **Things off the new paths** (`things_off_paths.py`, `fences_off_paths.py`, run again on the new paths): 318 street trees moved
  off a path onto the grass beside it, 17 letterboxes behind the path, 4 wheelie bins to the verge, 4 low front fences taken out, one
  boundary fence cut, and 67A Muriel Avenue's front moved back 0.9 m (in `app.html` and `beta/app.html`). 8 house fronts on a path's
  back edge are left: their houses are right behind.
- The ground pictures are repainted to match (`ground_sync.py`).

## Logan: only the streets near you drawn (13 December 2026)

Ash, 13 December 2026: "Logan: about 2.4 million triangles a frame. Roads alone are 591,000, because every road in the whole city is
drawn all the time, wherever you are. Fix".

- `tools/logan/roads_near.py` patches `logan-model.js` (`?v=77`): with `window.anRoadTile` set (app.html sets 2000 for Logan), the local
  streets and lanes (classes 4 to 7, 422,000 of the roads' 591,000 triangles on a phone at Low) are built in 2 km squares, and each
  frame the roads' update shows only the squares within 3 km plus three times the camera's height of you. The main roads stay whole.
- Each square is drawn once at load, whatever the view, so it goes to the graphics card and lets go of its copy in JavaScript, as the
  whole-city ribbons did; the same two builders are used for every square, so loading makes no more to clear away than before.
- Measured at phone size on Low, walking at the council: roads drawn 591,000 to 227,000 triangles; the frame 2.42 million to 1.63
  million triangles, 322 to 349 draw calls; memory the same (JavaScript 177 to 185 MB after a clear-out, within its usual spread).
  Street level and Free view at 300 m, 1.5 km and 4 km look the same as before.
- The LiDAR Viewer and the beta don't set `anRoadTile`, so their Logan is as before.
- Run it again after a rebuild of `logan-model.js` from ai-forge (with `phone_tune.py` and `tools/town/sharpness.py`).

## Inverloch: the Bass Highway divided (14 December 2026)

Ash, in Free view over the highway at Cashin Street: "Fix bass highway, cars on wrong side of the road and looks like a mess".

- **`town.json`** (`tools/town/inverloch_divided.py`, now `town.json?v=eaea6713`): the 18 pieces of the divided road from west of
  Cashin Street, past Cashin and Bear Streets and the Powlett Street roundabout, to 170 m east of it, are one-way 5.5 m carriageways
  (flag 4). They were 9.5 m two-way roads 7 to 9 m apart, so they overlapped, the short ones at the junctions kept a centre line,
  and the traffic, the GPS and Drive me there used both ways of both. The six splitter-island pieces at the roundabout north-east of
  town are one-way too, at the width they had (the model already lays each as a lane).
- **`inverloch-model-v78-13cee243.js?v=34`**, patched by hand as with #1177: no kerb-parked cars on a highway (class 0) or a one-way
  carriageway (`addParkedCars`; the random draws are unchanged, so every other street keeps its cars). The same change is in ai-forge
  `src/features/inverloch3d/life.ts` for the next build.

## Inverloch: the old red awning under the pub's sign (16 December 2026)

Ash: "remove the red pole underneath the esp hotel". It was the model's own red awning, along the whole Ramsey Boulevard wall from the
Esplanade Hotel to MK Thai. It's level, from the low end's ground, and the new fronts' verandah follows the ground up, so at the hotel's
end it hung out below the sign.

- **`inverloch-model-v78-13cee243.js?v=34`**, patched by hand in `nf` (the function that raises each building; rebuilding from source
  loses it, so put it back): the building whose middle is within 2 m of -114.8, -309.2 gets no awning, and its posts go up 3.3 m from
  the ground where each stands, to meet the verandah. Every other shop keeps its awning.

## Inverloch: the Bunurong Environment Centre's car park (19 December 2026)

Ash, with phone screenshots: "Remove these 3-4 parked cars", "Fix this carpark using street view", "Polish this area".

- **The car park** (`invBunurongCarPark` and `INV_BUN_LOT` in `app.html`, laid out on INV_BUN's u and v): OpenStreetMap's car park
  (way 768985478) and its aisle (way 768985479). The model drew only the loop of aisle, so the middle row of the town's own parked cars
  stood on grass. Google Street View (October 2025 from Ramsey Boulevard, September 2014 inside) and the satellite view show one asphalt
  lot with a double row of bays nose to nose down the middle. Now: asphalt over the lot, white lines (2.7 m bays, 5.5 m deep), concrete
  edges, a 1.8 m paling fence at the far end and low timber posts along the grass. Five more cars stand in the bays (`m.addCars`).
- **Ramsey Boulevard in front of the centre:** Street View shows kerbside bays there. They're painted on the road (`roadOverlay`), 2.3 m
  in from the kerb, which is found with `roadSurfaceAt`. The three cars that stood on the lawn beside it are in `INV_CAR_TIDY`.

## The arcade at 7 A'Beckett (19 December 2026)

Ash sent photos of the walkway between Paul the Pieman and Alex Scott and Staff: the front on A'Beckett Street, inside, and out
the back to the car park. Built in the town centre (app.html, after The Larder's arcade), so it comes into Explore with the block:
- The two buildings' outlines in `INV_TOWN.b` are pulled apart to leave a way through about 3.6 m wide and 33 m deep, and the
  shopfronts along A'Beckett leave the gap (`registerFront` with `{ gap: true }`).
- Brick paving, red steel portal frames about every 3.3 m, a corrugated iron roof with a clear skylight along the ridge, a glazed
  gable at each end. Cream block with the agency's red-framed listings on the bakery's side; white render with the agency's windows
  of listings and other shop windows on the other.
- Out the back: Chop's white hair studio with its blue sign and pointed window, five wheelie bins and a timber bench, the grey
  block next door with the gallery's sign. Two timber tables and benches at the front, the agency's red A-frame on the footpath.
- Estimated: the frame spacing, eave (3.1 m) and ridge (4.75 m) heights, the width, and where the shops' windows and doors fall.
  Street View was used only to place it (7 A'Beckett), not for any shape or picture.

## The arcade at 7 A'Beckett, off the footpath (19 December 2026)

Ash: "Arcade not bad but remove the start as to free up the footpath". The arcade ran 3 m out over the A'Beckett footpath (`F0 = -3.0`):
a frame, the front gable, roof, paving and one table stood on it, and the agency's A-frame was out in front of the agency. Now `F0 = 0`,
so it starts at the shopfronts; both tables are inside (1.3 and 3.8 m in) and the A-frame stands just inside the way in.

## Inverloch: the highway islands from any distance (20 December 2026)

Ash, of the concrete splitter islands at Powlett Street on the Bass Highway (#1302): green shards through the concrete, "it's to do with
view distance ... at certain views it's correct at others it's wrong". The tops (`invBassHighway`) stood only about 3 cm over the ground
in places, so from further off the ground won the depth test and showed through. They're 0.25 m higher now (0.18 m still let a corner
through on the Wonthaggi Road nose). Tested in headless Chrome from 12 m to 160 m off and at eye height.

## Inverloch: give way lines, roundabout lines, painted medians, islands' lanes one-way (20 December 2026)

Ash: "Go throughout all on Inverloch fixing up roads, add lines, look for things that look wrong and fix". The whole town was looked
over from above (a mosaic of 141 top-down pictures at 0.4 m a pixel) and along the main streets, and its streets checked against
OpenStreetMap. The streets themselves are sound (none through a building), and nearly every sealed street already had the model's
broken centre line. What was missing or wrong:

- **Lanes each side of an island used both ways.** `town.json` (`tools/town/inverloch_divided.py`, now `town.json?v=ade9188d`): the
  eight splitter-island lanes at the Williams Street and Bayview Avenue roundabout, the Venus Bay Road's two at the roundabout
  north-east of town, Sandy Mount Avenue's four each side of Powlett Street with the slip lane into it, and the two of Ramsey
  Boulevard's fork at Venus Street are one-way now (flag 4), points in the direction of travel, at the width they had. They were
  two-way, so the traffic, the GPS and Drive me there used either lane either way.
- **No lines where streets meet.** `invRoadPaintPlan` (then in `app.html`, now `tools/inverloch/road-lines.mjs`) works the paint out from `town.json` itself, so it follows the
  streets if they change, and `invRoadPaint` lays it as one part on the road surface (`roadOverlay`), in the model's line white. **Put any new paint on a
  road the same way.** The model draws its roads a little nearer than they are (`polygonOffset`), so a thin box 2 cm over one looks right up close and breaks up a few metres off, sooner the less sharply
  a phone draws: FoodWorks' two crossings did (Ash, 25 December 2026: "View distance issue"). To see it, take the picture small, about 400 points wide. What's painted:
  - a holding line (0.6 m bars, 0.3 m wide) across the lane coming in at every way into the six roundabouts, 21 of them: right
    across the lane beside a splitter island, across the left half of a two-way street;
  - a give way line the same across the left half of about a hundred sealed side streets where they end at a highway, main road
    or collector (classes 0 to 2), with 8 m of unbroken centre line leading up to it;
  - the lines OpenStreetMap has signs for on the back streets: give way on Alma, Scarborough and Hopetoun Streets, and a stop
    line (unbroken, 0.45 m) on Reilly Street at Bayview Avenue.
  The Esplanade Hotel junction and Reilly Street at the clock are left as they are (`INV_PAINT_OWN`).
- **Sandy Mount Avenue was a bare 14 m slab each side of Powlett Street,** two overlapping carriageways with nothing between them.
  A fork whose island the model doesn't raise gets a painted median: an unbroken line 1.85 m off the middle of each lane, one line
  where the lanes close up, hatching where it is wide enough, and a blunt end where a street cuts across (the Bass Highway's
  measures, `invBassHighway`). Two on Sandy Mount Avenue and one at Ramsey Boulevard's fork. The hotel junction's forks have islands
  of their own (`INV_PAINT_ISLANDS`).
- The street list is read once: the paint reads it as the town is built and the traffic takes the same read (`T.invStreets`); it
  used to read it itself four seconds in. Working the lines out takes about 20 ms on a PC.

Checked with `tools/test-inverloch-road-paint.cjs`, from above at every one of the 124 places, and at eye height at the Bayview
Avenue roundabout, Alma, Reilly, Hopetoun and Scarborough Streets, Sandy Mount Avenue and Ramsey Boulevard.

## Inverloch: edge lines along the rest of the Bass Highway (20 December 2026)

The second part of "Go throughout all on Inverloch fixing up roads, add lines". The highway had an edge line each side only where
`invBassHighway` paints its way into town from the west; a few metres further out it was bare again, and so was the rest of it. Now
`invRoadPaintPlan` gives every two-way length of highway (class 0, 9.5 m) an unbroken line 0.75 m in from each edge, 0.16 m wide as
those are: 12.2 km of line in 964 strokes of up to 12 m, in the same part as the give way lines.

- The model lays a street as its points set out to each side and mitred at the bends, so the lines are worked out the same way and
  stay the same distance from the edge round a bend.
- A gap where a street or a service road (classes 1 to 4) comes in, on the side it comes in from: its width and 3.5 m each way.
  Tracks and paths don't break the line.
- None where `invBassHighway` has its own (`INV_PAINT_EDGED`), but for the first 3 m, which joins the two up (its lines start square
  to the map, not to the road, so one side started 2 m late). None beside the roundabouts' splitter islands or on the one-way lanes.
- Main roads out of town (the Venus Bay, Kongwak and Cape Paterson roads) are left with their centre line only: there is nothing
  to say what paint they have.

Laying the 964 strokes on the road takes about 40 ms on a PC, once, as the town is built. Checked from above at Katrina Street,
Ullathornes Road, the top of Sandy Mount Avenue, both ends of the roundabout north-east of town and a bend, from the road, and far
out west and east.

## Inverloch: NaN points at 16 and 20 Nautilus Road (20 December 2026)

Found while checking the new road paint's console output: `THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN` on
every load, twice with a quality change. It was `invNautilusRoad16And20`: the studs in number 20's porch gable are drawn with
`beam`, which sets a strip out across the member's length along the ground, and the middle stud stands straight up under the peak,
so it had none (0 / 0). Its six points were NaN, the stud wasn't drawn, and a part with NaN bounds is never left out of a frame.
It's leant a hair now, as the other studs are. `tools/test-inverloch-nautilus-16-20.cjs` builds the two houses and checks every point.

## Inverloch: the Environment Centre's east end and the shed on the vacant land removed (20 December 2026)

Ash, with an aerial photo and a marked-up screenshot: "Environment centre has two buildings that don't exist in reality".

- The Centre's east part (OpenStreetMap's outline, way 472789980, runs 13.3 m further east than the building does) is no longer
  built by `invBunurongCentre`: its walls, roof, fascias, solar array, whirlybirds, air conditioner and solid. The building ends at
  u = 0 in the plain grey block wall to the vacant land, with its parapet. The outline is still cleared whole (`INV_BUN_CLEAR`).
- The shed behind it on 16 The Esplanade (`town.json` house 6206) is cleared with `clearLatLon`.
- The sign pole, the water tanks and the mound on the vacant land stay where the photos' GPS put them, which agrees with the aerial.
- Not done: the aerial's scale bar puts the Centre's north front at about 24 m, and it is still 34 m here. Its fronts were set out
  along OpenStreetMap's outline, so the whole building may want shortening, which means re-fitting every sign, door and window.


## Inverloch: Ramsey Boulevard's four shops polished (23 December 2026)

Ash, with a picture of Hotondo Homes, Paradise Pizza, Inverloch Fish & Chips and MK Thai: "polish these up". They were one flat 7 m wall that sloped with the
street, with each name on it twice (three times with the hanging sign), and red posts in among the model's grey ones.

- **Single storey.** `STRIP` in `app.html` (above `ROWS`): `sky` is the top of their parapets in metres off the sea, 15 cm over the model's own roof (17.05), so
  nothing grey shows over them. In Ash's satellite picture their shadow is about as long as the Environment Centre's, so they're about that tall. Each is level, a small step
  down from the last, with one sign. Their tops (`parapet`) are our own design, not copies: white boards, a low arch, brick, panels.
- **Posts.** The model's stop where the app says so (`globalThis.anNoPost`, `apply_no_posts` in `tools/lidar/model_lidar.py`), and each shop stands on its own, one
  where two shops meet.
- **The pub's upstairs** has a body 6 m deep behind its wall. It was a sheet standing by itself over the shops' roofs.
- **Air conditioners** on the model's big buildings are left out where they'd hang off the roof (`apply_roof_units`): two floated over the yard behind these shops.

## Inverloch: the old red awning across from the pub (20 December 2026)

Ash, at Inlet Fish & Chips: "Move signs up, fix flashing red roof". The model's own red awning still ran under the new verandahs along
A'Beckett Street's north side (6-8, Inlet Fish & Chips, Inverloch Palace, Stockdale & Leggo), as it did on Ramsey Boulevard until 16 December.

- **`inverloch-model-v78-13cee243.js?v=34`**, patched by hand in `nf` beside the Ramsey one (rebuilding from source loses it, so put it
  back): the building whose middle is within 2 m of -75.86, -364.66 gets no awning either, and its posts go up 3.3 m to meet the verandah.

### Grass out to 200 m (20 December 2026)

Ash: "Push it to 200m". The terrain shader's `nearBy` fade in `inverloch-model-v78-13cee243.js` was
`smoothstep(130, 190)`; it is now `smoothstep(200, 210)`, so the designed grass is full strength to 200 m and gone by 210 m.
The designed ground blocks (204.8 m) are already wanted out to 210 m from the camera, so nothing new loads: only more of
the screen runs the grass shading. The bundle's `?v=` went to 11.
## Inverloch: beach teepees, the timber pier to stand on, no weather, the clock's squashed tree (20 December 2026)

- **No weather.** Ash: "Get rid of the weather in the 3d models". Only Inverloch's model has any: a cycle on the clock (`z3`, about
  every few minutes) of cloud building, a passing shower that wets the roads, and every fourth one a storm with lightning over the
  inlet and thunder. Hand-patched in `town3d/inverloch-model-v78-13cee243.js` (`?v=10`): `z3.update` keeps fair-weather cloud (cover
  0.38) and no rain, wetness or storm, so the showers, the wet ground, the lightning and the thunder never start. **A rebuild of the
  model from ai-forge must carry this over** (in the weather's update), or the weather comes back. Moorooka and Logan have none.
- **The timber pier beside the boat ramp** (OpenStreetMap's pier, which the model builds in `x3`): you walked under it at the water.
  Ash: "Fix boat ramp, make it so I can stand on brown walk thingo". `invTimberPier` gives `T.deckAt` its walk (3.4 m wide at 3.075,
  the model's 2.05 m in Explore's 1.5x heights), its head (6.4 by 5.2 m) and its ramp up from the beach, worked out the way the model
  lays them; its rails are the town's collision (`T.invStatic`), so you go up and down by the ramp. Checked by walking: up the ramp,
  out along it at 3.08 all the way, the rails holding you at the sides and the head's end.
- **Beach teepees.** Ash: "Add some of inverlochs specialist teapeas. The stick things they build on the beach. Add maybe 15 sporadic
  placed or so around the Inverloch coastline in sand". `invBeachTeepees` stands 15 (`INV_TEEPEES`) along the sand from the surf beach
  in the west to the inlet beaches in the east: picked from the town seen from above (sand, back from the water, off roads, at least
  about 400 m apart) and kept only where the model's ground is dry above high tide (1.3 m), level and clear. 13 to 19 weathered
  driftwood sticks each, leant together with their tops crossed, two thinner ones woven across, a gap for the way in; one part for all
  of them. Their sticks stop you (`grid.post`), the gap doesn't. Their places and shapes are made up.
- **The clock's squashed tree.** Ash: "Fix busted tree, just remove". The gum in the Rotary clock's garden (the town centre's
  `INV_TOWN.t` at 27.0, 25.3) had the clock's lamp post through it and its leaves squashed round it: taken out.

## Free view, then Explore, drops you where you're looking (20 December 2026)

Ash: "Let's make it so if I'm in explore and I press free view I teleport there". Explore up to Free view and back used to take you
back to where you stood however far you'd moved the map (Ash, 16 November 2026: Free view "doesn't move their player"). Now, in every
town, `toMode(true)` lands you on foot at the ground in the middle of the Free view (`walkFromHere`), facing the way the view faces,
on clear ground: `T.car.walkSpotNear` looks out from that spot to 32 m for somewhere that isn't inside a building, in water, on a
parked car or off the model (the same checks as Unstick). Any car you were in is left where it was (`setMode` drops it).

- If the middle of the view is still within 25 m of where you left (you only looked), or the view hasn't moved from the start, you go
  back where you were, in what you were in, as before.
- `toMode(true, true)` keeps the old way, for the GPS and Drive me there: both carry on from where you stood in Explore.

Checked at iPhone 13 size in all three towns: up and straight back down puts you on the same spot; moving the map 300 m and pressing
Explore lands you within 2.3 m of the middle of the view, on foot, on clear ground, and walking works after.

**A shorter jump (24 December 2026).** Ash: "free view into explore jumps too far forward, make it less but ensure it continues to avoid
going inside buildings". Two things sent you too far. You landed right on the middle of the view, so what you were looking at was under your
feet or behind you. And tilting the view up runs its middle off towards the horizon: 20 degrees up from where Free view opens put you 293 m
past where you stood, 30 degrees up 775 m. Now, in every town:

- `walkFromHere` never looks further ahead than the tilt Free view opens at (-0.69), however far up you've tilted. Only tilting up, then
  pressing Explore, takes you back where you were.
- `landHere` puts you a third short of that, 60 m at most, but never back past where you stood. To change how far you go, change its 0.35 and 60.
- `T.car.walkSpotNear` keeps you a metre off any wall (it was 35 cm), goes by the walls themselves in Moorooka and Logan (`T.footWalls`), and
  stays out of 1 Albatross Drive. Nowhere clear within 32 m (a big shopping centre, the sea): back towards you a bit at a time. It used to give up
  and leave you in the building.

| How far ahead of the camera you land (Inverloch, middle of 60 goes) | before | after |
|---|---|---|
| 40 m up, as Free view opens (40 degrees down) | 50 m | 33 m |
| 40 m up, tilted to 11 degrees down | 196 m | 33 m |
| 190 m up, as Free view opens | 231 m | 174 m |
| 190 m up, tilted to 20 degrees down | 521 m | 171 m |

Aimed straight at buildings 7,560 times over the three towns: 121 landings were inside one or hard up against its wall before, none now. Not tried on a phone. No listener, fetch or DOM change.
Test: `tools/test-inverloch-free-view.mjs`.

### The boat ramp, straight (20 December 2026)

Ash: "The grey thing is not straight". The model's own boat ramp (`v3`, called for -38.63578, 145.73393 in the landmarks build)
heads for the deepest water in 15 degree steps and is one flat slope, so it sat crooked beside the grey jetty and the sand cut
across it on a slant. That call is hand-patched out of `inverloch-model-v78-13cee243.js` (the list now holds only the other
ramp, -38.63595, 145.73085), `?v=12`. `invBoatRamp` in `app.html` draws the ramp instead, parallel to the jetty. A model rebuild
must carry the removal over (or drop that ramp in the ai-forge source).

**Replaced on 22 December 2026** by the ramp in `inverloch-streets.mjs` (below); `invBoatRamp` is gone from `app.html`, and the
model still leaves its own ramp out.

## Inverloch: the boat ramp and its car park (22 December 2026)

Ash: "Fix up the boat ramp". The ramp was a plain grey strip that started in the grass: the car park's asphalt stopped 10 m short of it, four
cars were parked across the way, the rest stood on gravel with no bays, and there were no rock walls. It's built as it is now, in
`town3d/inverloch-streets.mjs`, a module of Inverloch's own (so none of it is in the shared `app.html`).

- **What it's from.** OpenStreetMap for the outline, lanes, paths, slipway and pier ([way 186249854](https://www.openstreetmap.org/way/186249854)
  and its neighbours). The layout inside is read off [BobTanGo's photo from the air, 7 December 2025](https://commons.wikimedia.org/wiki/File:Inverloch,_from_above._December_2025.jpg),
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), the one the jetty was sized from. Its camera was worked out from the pier's end and bend, the
  toilets' corners and the gravel track (all within 2 pixels), so a spot read off it is good to about 1 m across the view and 3 m along it. The photo
  isn't in the repository. [Council](https://engage.basscoast.vic.gov.au/inverloch_carpark) says the car park is sealed and lined, and [Better Boating Victoria's
  plan](https://betterboating.vic.gov.au/wp-content/uploads/2021/11/InverlochBoatRamp_Lanscape_Concept_Plan_FINAL.pdf) counts 29 bays for a car and trailer (24 here, with the two for rigging). No Street View or satellite was used.
- **Made up:** bay sizes, the planting, each rock, the marks for the shared path, and which bays are full.
- **The ramp:** a concrete apron as wide as the photo has it, from the asphalt (at the asphalt's own slope) to level, then two 3.8 m lanes along the jetty to where the water's 1.6 m deep. It's
  registered as road, so feet and wheels go by the concrete, not the sand under it: no step over 5 cm in any 25 cm.
- **The car park:** `RAMP_LOT` is the whole of it: its edge, gardens, rows of bays, arrows and lines. The model's own lanes there are cut out with
  `clearPolygons` (`RAMP_CLEAR`). 24 of the town's own cars you can drive, and boat trailers behind the ones in long bays.
- **The rocks** (`ROCKS`) are walked over (`T.deckAt`), up to 45 cm.
- **Nobody camps in it.** The model scatters people and umbrellas round the foreshore by height above the sea, some of them in the car park. It now asks
  `anNoPeople(x, z)` first. That's a patch to the model (`tools/lidar/model_lidar.py`, `apply_no_people`; `?v=15`), so a rebuild gets it back by running that tool.

## Inverloch: the other 23 car parks (22 December 2026)

Ash: "fix car parks". The model had 29 car parks on the map and had drawn the bays in five of them. The rest were a lane or two over
grass, with cars parked in rows on the lawn. All of those are laid out now, the same way as the boat ramp's: one sealed area with a kerb,
bays, planted ends and a way in (`installLots` in `town3d/inverloch-streets.mjs`; `kit` builds both).

- **What it's from.** Where each one is, its outline and the lanes through it are OpenStreetMap's. **The layout inside is worked out, not
  surveyed:** OpenStreetMap doesn't say where the bays are. `tools/inverloch/lots.py` does it by rule (bays 2.6 m by 5.4 m square to the
  kerb where they fit, 2.3 m by 6.2 m along it, at least 5.8 m to drive through) and writes `town3d/inverloch-lots.mjs`. Change a car park
  there, not in the generated file, then raise the file's `?v=` in `inverloch-streets.mjs`, and that one's in `app.html`.
- **It checks itself** and stops if a bay is off the asphalt, in a garden, a building or a street, or over another bay. Kerbs open where the
  edge meets a street or a lane.
- **Gravel ones** (the tennis club, the golf club, the transfer station and Surf Parade's) have logs along the edge, with no kerbs or lines.
- **Cars:** 224 of the town's own kind, all added in one call. The town's own cars that stood half on a car park, or double-parked at its bays,
  are hidden with the others tidied away (`tidyCars`, 21 of them).
- **What it costs:** 5,500 triangles in 11 groups of up to 4 draws, 20 ms.
- **Left as they were**, because they were already done: the supermarket's, the Environment Centre's, A'Beckett Street's kerbside bays, the three
  bays near (-50, -491) and the medical centre's forecourt.

## Inverloch: the missing road lines (22 December 2026)

Ash: "Look for missing road lines and add". Every centre line was measured along its street for gaps, and the junctions were looked at from above.

- **Back street junctions had no lines at all.** Only side streets off a main road did. Now a street that carries straight on has the way (the more
  important, then the one that runs further in all) and the others get a give way line with unbroken centre line up to it: 50 at crossroads
  and 87 where a street ends at a back street of 200 m or more. Courts, closes, places and lanes are left alone.
- **The line across the mouth goes the whole way now,** heavy (0.3 m) across the way in and light (0.15 m) across the way out, with 11 m of unbroken
  centre line, not 8 m. That's how Nautilus Road and Pymble Avenue are marked at The Esplanade in [BobTanGo's photo from the
  air](https://commons.wikimedia.org/wiki/File:Inverloch,_from_above._December_2025.jpg) (7 December 2025, CC BY 4.0), which also shows Nautilus Road giving way at
  Bayview Avenue. **Those three are from the photo; which of the rest have lines in real life is by rule, not surveyed.**
- **153 missing centre dashes.** The model leaves out the first and last of every piece that ends at a junction (458 of them), so a street in two pieces had a
  hole of about 30 m at each side street. They're filled where the street carries on. Another 38 didn't come out where a side street's
  asphalt lies over them (`LOST` in the tool: found by running the model's own rule and looking for the paint). In the middle of a crossroads the
  model lays none, and that's left so.
- **Edge lines on the lanes at the two roundabouts out of town,** which stopped 85 m short.
- **It's worked out beforehand now.** `tools/inverloch/road-lines.mjs` has the planner that was in `app.html` (`invRoadPaintPlan`) and writes
  `town3d/inverloch-lines.mjs`, 29 KB, so the phone only unpacks it (a few ms, where working it out took 20 ms before and would have taken 100 ms). Laying them on the
  road takes twice as long as it did (2,738 strokes, not 1,455: 164 ms, not 75, in a slow test browser), once, as the town is built. It has to be run again
  when `town.json` changes: `tools/test-inverloch-road-paint.cjs` fails if it wasn't. The strokes still go on as one part, at the same moment as before.
- **Not changed:** OpenStreetMap says The Esplanade has no centre line between Bay Street and Grandview Grove, and the photo shows none to speak of. The model's
  own dashes are still there.

## Inverloch: kerbs through the town (22 December 2026)

Ash, number 5 on the ideas list: "Footpaths for the rest of town", whose proper kerbs stopped just past the shops. 106 km of kerb now, both sides of nearly every street
west of Screw Creek, with 617 rounded corners where they meet.

- **Planned beforehand.** `tools/inverloch/kerbs.py` reads the streets and paths in `town.json` and the painted driveways in the ground pictures, and writes
  `town3d/inverloch-kerbs-plan.json` (72 KB to download). **After any change to `town.json` run `node tools/inverloch/road-lines.mjs`, then
  `python3 tools/inverloch/kerbs.py`, and raise each `?v=`.** The tests fail if the plan was made from an older street list.
- **Laid once, as the town opens** (`town3d/inverloch-kerbs.mjs`), on the streets as they really lie. A strip of concrete channel, a 7 cm kerb, then grass sloping down
  over 1.15 m to where the ground was (the model's streets stand 22 to 30 cm above it). The grass is the ground's own material and picture, so there's no join to see and it
  changes with the graphics level. Nothing's built, loaded or uploaded as you play: `frame` only picks which 240 m squares are near enough to draw.
- **What crosses it.** The kerb drops at a painted driveway, and is flat where a footpath comes to the road, with a ramp down to the path. What people have built in front of their
  houses isn't in the plan: `joinParts` shows the kerbs each piece as it's added (`seen`), so a new driveway gets its dropped kerb by itself. Over 9 m of paving
  counts as somebody's own (the shops' paths) and the kerb stops there. It also stops at car parks, bays and lanes.
- **Where a street isn't where the plan has it** (a turning lane someone added, a narrower stretch, a roundabout) it looks up to 2.6 m either way for the edge and follows that.
- **You can stand on it.** One entry in `T.pads`, so you step up 8 cm and walk down the grass.
- **Which streets have one is by rule, not surveyed.** The one free photo from the air (BobTanGo, CC BY 4.0) shows a pale concrete kerb both sides of Nautilus Road and on the houses' side of
  The Esplanade, and none on the foreshore's side. So: both sides of a back street with houses on it; the houses' side only along the foreshore and the main roads in and out
  (`HOUSES_SIDE`); none on the highways and country roads (`NONE`). A corner is 6.5 m round, from the width of Nautilus Road's mouth in that photo. If you know a street that's
  different, those two lists are where to put it.
- **What it costs:** 6 to 12 more pieces to draw (about 3%) and 9,000 to 30,000 triangles (1 to 2%), and no shadows. Laying it takes 0.7 s of the 11 s opening in the slow test browser. The model looks
  up how high a street is in smaller squares now (`apply_street_index` in `tools/lidar/model_lidar.py`, `?v=17`), which gets about half a second of that back.
- Left: the main roundabout's edge has none, and where a wide side street ends against a narrower one the kerb goes round the half circle of asphalt that sticks out opposite (Garden Crescent).

Tests: `tools/test-inverloch-kerbs.mjs`, among them that no kerb crosses a street or a lane anywhere.
## Inverloch's roads: how they join (23 December 2026)

Ash: "Look for errors in roads. In particular line markings. Where the newly draw roundabouts meet the road. Like in this screenshot there is a dick like
connection from roundabout into street on the right" (Bayview Avenue, east of Williams Street), and "Some roads so not fully connect not green line".

- **The bulge**: the two lanes on that side were 10.7 m wide in `town.json` where they meet a street 6.5 m wide. They're 6.5 m now (only the width: nothing moved).
- **A side street's end stops at the far side of the street it meets** (`anStreetEnd` in the model, `apply_street_ends` in `tools/lidar/model_lidar.py`). It went
  half its own width past the middle, so a wide one stuck out the other side: Garden Crescent did at both ends.
- **A lane carries on in under the street it comes off** (`apply_lane_under`), as side streets did already. The model cuts each piece of asphalt where a higher one
  starts, so from the lower side you looked in under the edge at the grass: the green line. Where the app has added a car park or a yard, `tools/inverloch/seams.py`
  works out a strip to go in under the join (`seams.json`), and closes the few gaps of up to 24 cm; `kerbs.py` puts them in the kerbs' plan as `under`.
- **The kerbs run along the real edge.** `tools/inverloch/asphalt.py` works out each street's outline by the model's own rules (a lane wide into a roundabout, 25 m to
  change width, round corners at a roundabout), and `kerbs.py` plans from that instead of the plain widths. Where a side steps in or out it's brought into line over
  20 m or so. Check it against the running model with `--check`: it matches to a few square metres in 720,000, apart from what the app draws itself.
- **The lines** (`tools/inverloch/road-lines.mjs`): a centre line up to each splitter island in town and up to the small roundabouts' holding lines; an unbroken line
  stops a metre short of the next dash and before the next street; one that starts where the model has a dash takes its place (`SKIP`, `globalThis.anNoDash`); and
  nothing where the highway and the farm's roundabout paint their own.
- **The old road in the ground pictures** (`tools/ground/inverloch/old_road.py`): asphalt was painted under every street at its plain width, and stuck out past the real
  one as dark lumps and strips. What's past the real edge, if it's a strip or a lump under 2.7 m across, is lawn: 26 blocks, about 2,000 square metres.

After any change to `town.json`'s streets: `node tools/inverloch/road-lines.mjs`, `python3 tools/inverloch/kerbs.py`, then raise the `?v=` of each file that changed.

## Traffic: clockwise round every roundabout (23 December 2026)

Ash: "Some cars in Inverloch are acting American again. We drive left around a roundabout". A roundabout's ring has a flag of its own in `town.json`
(2), not the one-way flag (4), and only the one-way ones were driven one way: round Bayview Avenue's, cars went anticlockwise far more often than not.
`townStreetData` counts a ring as one-way now, so the traffic, the GPS and Unstick all follow it. A car on a small ring could also hop back a point, over
and over; it never goes back on to the street it's on unless that's a ring closing. `tools/test-inverloch-roundabout-traffic.cjs` runs the traffic for 12
minutes round each roundabout in Inverloch and Moorooka and fails if any car goes the wrong way. (Logan's traffic leaves its roundabouts out.)

## Inverloch: the surf beach as it was rebuilt (23 December 2026)

Number 3 on Ash's list ("Do 1 2 3 5 7 10"). The model's ground came from a survey made before the beach washed away, with a 7 m ridge between the surf
club and the water. The beach was rebuilt in 2026: about 1 km of sand from the bend in Cape Paterson-Inverloch Road to Ozone Street, with a flat-topped
dune about 20 m wide, 3 m above the sea at Ozone Street and up to 4 m further west (Victoria's Department of Energy, Environment and Climate Action,
Cape to Cape Resilience Project, CC BY 4.0).

- **The ground:** `tools/inverloch/surf_beach.py` reshapes `height.png` and paints `ground.webp` and `ground-2k.webp`. All three have a `?v=` now, in
  the `inv` line of `app.html` (`build.py` reads them from there), so a phone doesn't keep the old ground under the new town. The water's edge and
  Wreck Creek's mouth are where they were.
- **On it:** rows of young grass with a way through (`inverloch-surf-beach.mjs`, under 20,000 triangles, drawn only from nearby), as the surf club's volunteers
  planted in September 2026. 14 trees that stood on the old ridge are gone.
- **Not surveyed:** exactly where the old bank stands, and how steep the sand is (1 in 5).

## Inverloch: the surf beach car park (23 December 2026, its south side 27 December 2026)

Ash: "Fix the surf beach carpark. Use street view". It was two surfaces that didn't meet: the model's own lane, and a patch laid over the ground beside it
(`surf-club-landward-arrival.mjs`), whose edge came out as saw teeth all along the lane. There were 8 painted bays, and the gravel path to the beach
started in the middle of them.

- **It's the 24th lot in `tools/inverloch/lots.py` now**, one surface with the lane cut out from under it, like the others; the patch is gone. The others'
  bays are set out by rule. This one's north side was looked up on Google Street View (October 2025, from Surf Parade at both ends) and Google's satellite view, and
  drawn by hand, good to a metre or two: in and out at the west with a give way sign and a curved centre line, in only at the east, 18 bays nose to the
  scrub along Surf Parade, 3 end on at the west. Nothing of Google's is in the repo.
- **Its south side is off the state's aerial photo and Rod's photos of 26 December 2026.** It had been 2 to 4 m too far south, with bays on the club's own concrete. 7 bays nose to
  the grass, 5 to the concrete outside the garage (an accessible one first, the club's ute in the third), 4 in front of the toilets, then the kiosk's sand between its posts,
  and the yard at the east end where the surf school's trailer stands.
- **What a lot can have besides** (`LAID` in `lots.py`, laid by `more` in `inverloch-streets.mjs`): `aprons` (concrete, cut to the back of the kerb), `posts`,
  `trees` and `scrub` (tea-tree), `accessible`, `things` (a trailer, picnic tables, bins, a give way sign, a notice board), `gone` (what else of the
  model's to cut out), `free` (a bay kept empty), and a corner's fourth number 2: no kerb but a sandy shoulder. A row's `full` says which of its bays have a car in without rolling
  for them; with `spare` to match, the car parks after this one keep the cars they had.
- **Estimated:** how tall the trees are, and what's parked where. The notice board has no words. Which way you may drive at the east end is read from the arrow painted there.

## Inverloch: the surf club (23 December 2026, rebuilt from Rod's photos 27 December 2026)

Rod sent 47 photos on 26 December 2026: 34 round the building and down the track to the beach, 13 of the garage with its doors up. It was here already, worked out from Street View (Ash: "Only
use new photos, it changes a lot", "Discard any photos from before 2022"), but a twelfth too small, with its garage shut, no kiosk, the wrong windows at the west end, and a grey
shed that isn't there any more.

- **`town3d/inverloch-surf-club.mjs`** (`surfClub` on Rod's list, built with the kit) is all of it: the two wings, the tower with the air conditioners in its open top, the way in under its
  canopy, the kiosk's hatch and menus, the members' door, the deck with its tables and rail, solar panels, tank and brush fence. **You can walk into the garage:** two buggies, two jet skis on
  their trailer with the rescue sleds, five rubber boats (three on a rack), outboard motors, paddle boards up both walls and under the ceiling, rescue tubes, and the shelves of gear.
- **Outside:** the club's ute in its bay, the sandy yard with its posts, flags and tables, the track down to the yellow Surf Rescue van, the rescue tube, the grass at the east end with the surf
  school's trailer, bike hoops, the banner about the dunes and the old twisted tea-tree. The scrub is `inverloch-scrub.mjs`'s.
- **The dune behind it** (`DUNE`, `duneAt`) stands up to 1.65 m over the model's ground, which is level there. That's why you see only the top storey from the beach, as in Rod's photos. You can
  walk over it (`K.floor`). The kit's `bank` takes one height for a slope; here each corner of the crest carries its own.
- **How it was measured:** 13 of the photos of the outside and 5 of the garage were lined up with each other to about 3 pixels in 2000 by the courses of its blocks (20 cm each), then set on the
  map by the roofs and the car park's posts in the state's aerial photo. The two wings' upstairs floors aren't level: the east one is 47 cm higher. Heights are over the garage's floor.
- **A guess:** the roof over the kitchen, what's behind the brick fins on the north side, the garage's far corners, which board or boat is where on its rack, and the height of the dune away from
  the two places it was photographed from. In the photo there's a white ute between the buggies as well: that bay's left empty so you can walk in.
- **Left out:** number plates, boat numbers, makers', sponsors' and the club's own badges, prices, phone numbers, cameras and people. The surf school's trailer has its name in plain letters.
- **Moved to make room:** the trail bike, the sign about joining the club and the wombat's patch of grass.
- **The model leaves its box out** where `globalThis.anOwnClub` is set, now when Rod's list has loaded with `surfClub` in it (`apply_own_club` in `tools/lidar/model_lidar.py`, `?v=25`; **run
  it again after a rebuild**). If the list doesn't load, the box stays. The flags, tents and boards on the beach are still the model's.
- **What it costs:** 26,200 triangles on a computer and 20,300 on a phone, in the list's own draws (the one before was 9,800 in a draw of its own), and 128 more rows of the second picture.
- **Tests:** `node --test tools/test-inverloch-surf-club.mjs`.

## Inverloch: A'Beckett Street's angle parking, one row (23 December 2026)

Ash, with a picture from above: "all angle parking". The north side from Reilly Street to Inverloch Palace is one unbroken row in life. Explore had square bays outside the
chemist, the footpath bulging out by the empty lot, then angled bays outside Inlet Fish & Chips.

- **`INV_AB_BAYS`** (in `app.html`) is the whole row: 25 bays, 3.08 m apart along the kerb, 30 degrees off square with their noses to the east, measured off his picture. The
  first 11 are painted by the town centre's block (`bayRun`), the rest by `invCentreFootpaths`. Four are left empty, and any with a tree in it.
- **The kerb runs straight on past the empty lot.** The civic paving stops 4 m further west (`INV_PAVE_CIVIC`), and the wedge where the street narrows is asphalt.
- **`INV_PAVE_CLEAR`** reaches a little further at the block's edge and by the corner: slivers of the model's old footpath stood up through the bays.
- **Not changed:** the south side (parallel, as in the picture) and the square bays in front of the Hub, which the picture doesn't show.

## Inverloch: no painted grass on the sports grounds (23 December 2026)

Ash: "With the footy oval and bowls club and similar remove the painted grass as they already have nice grass". The lawn the ground plan paints everywhere ran over
the two ovals, the two bowling greens and the six tennis courts, and hid what the town's ground colours have there: mowing stripes, green synthetic, blue courts.

- `tools/ground/inverloch/no_grass_on_pitches.py` clears it inside each one's mapped line (42,451 m2 in 11 blocks). Outside the lines it's as it was.
- **Run it again after anything that paints grass** (`coast_grass.py`, `grass_feather.py`, `reserve_lawn.py`).
- **The two ovals follow their white line** (Ash, later that day, with a picture of the turf stopping short of it: "footy oval, draw the grass or no grass more accurately").
  The model rounds the mapped outline into an ellipse for the line, and that outline was up to 2 m inside the line in places and 10 m outside it in others. The turf now
  runs 1.2 m past the line all the way round (`ROUND`), and what was cleared beyond that is lawn again, as it was. The oval by the tennis club also loses the strip of asphalt that ran under its line.

## Inverloch: the Lions Den (23 December 2026)

Ash said "yes go" to the Lions Den next, from the same batch of his dad's photos. Explore had a plain box across the oval from the club rooms.

- **`town3d/inverloch-lions-den.mjs`** builds the Lions' long charcoal shed, the taller one on its east end, the electronic scoreboard over the hotel's hoarding,
  the Lions' community notice board, the mulch and mesh fence along the street, the logs, and the gravel round it all. About 4,600 triangles and three small drawn
  pictures (corrugated iron, mesh, lettering).
- **Where it comes from:** Rod's 15 photos of 18 December 2026. The sheds and 14 of the cameras were solved for together (about 110 points, most within 3 pixels of
  1400), so sizes are good to 10 or 15 cm. The long shed came out 22.5 by 6.9 m, and OpenStreetMap has 22.4 by 6.8 (ODbL). The new shed isn't on the map, so its
  size and place are from the photos alone. The photos aren't in the repo.
- **The lettering** has the words on the real boards in plain type. The Lions' emblem is a plain gold and blue disc, the hotel's a plain oval, and phone numbers,
  email and web addresses and the contact's name are left out.
- **Estimated:** how far the gravel goes to the east and south, the fence west of the long shed, and anything on the roofs, which his photos barely show.
- **Colours:** the walls are drawn lighter and warmer than the paint, because the town's light takes a dark colour down to navy.
- **The ground:** both sheds share one floor (the real new one is about 20 cm lower, but Explore's ground rises that way). Bark mulch is a new kind of ground, 7 in
  `TOWN_GROUND`. The gravel comes out of the grass over its last metre, so its edge is a straight line, not steps.
- **The model leaves out** its own box, the tan path under the gravel, and one tree his photos show isn't there. If the module doesn't load, all of those stay.
- **Left out on purpose:** the log from the new shed's back corner to the street fence. It's in his photos, but it shut off the whole back of the sheds (Ash, 23 December
  2026: "there is an unpassable barrier stopping me walking around the building, plz remove it").
- **Not done:** inside the sheds, the trucks and caravan parked to the east, the netball courts and the skate park.

## Inverloch: the football and netball club rooms (23 December 2026)

Ash: "Look through my dads whatsapp for the photos. Add football & netball club rooms". Explore had a grey two-storey office block at the Recreation Reserve,
where the real one is a single-storey brick pavilion.

- **`town3d/inverloch-club-rooms.mjs`** builds it: brick walls, the verandah on its gold and blue posts, two rows of benches, the raised roof with its row of
  windows, solar panels, skylights, the sheds, tank and container behind, the sponsors' boards, the kiosk, the timekeepers box, the phone tower and the
  gravel round it all. 8,445 triangles and three small drawn pictures (bricks, battens, lettering).
- **Where it comes from:** Rod's 13 photos of 18 December 2026, which carry where he stood, which way he faced and his lens. His 13 cameras and the building were
  solved for together from about 200 points, most within 3 pixels of 1400, so sizes are good to 10 or 15 cm. The brick courses (86 mm) and door heights gave
  the scale; the roof came out 16.4 m deep, as OpenStreetMap has it. It's placed on OpenStreetMap's outline (ODbL). The photos aren't in the repo.
- **The lettering** has the words on the real boards in plain type, without phone numbers: the club's eagle and the sponsors' logos are theirs. The name over the
  door is read from a dim photo as "C.J. Butcher Pavilion"; nothing online confirms it. One board on the west end couldn't be read behind a parked car, so it's blank.
- **The ground:** the floor is level and the survey's ground falls 1.4 m along it (Explore's hills are half as high again as life), so there are banks at the
  front and the east end. You and cars stand on it through `T.pads`. The gravel is a new kind of ground, 6 in `TOWN_GROUND`.
- **The model leaves out** its own block (`anGoneKeepColours`, so no other roof changes colour), the tan path under the gravel and one tree his photos show isn't
  there (`clearings`). If the module doesn't load, all of those stay.
- **Not done:** inside it, the netball pavilion by the courts, the fence round the oval, and the blue hut behind, which is really a green shed further west.

## Inverloch: straight driveways, on top of the footpaths (23 December 2026)

Ash, with a picture of Toorak Road: "The new footpaths are nice but we need to consider the old ones, If you've drawn a new one, remove the old one.
Also where there is a driveway, the driveway should sit ontop so that I see the colour of the driveway. There are lots of not straight old paths. The
screenshot shows the driveway issue and it also shows some odd bits coming off previous paths."

- **The ground pictures are drawn again** (`tools/ground/inverloch/straight_drives.py`, 169 of the 218 blocks in `inverloch-surface`). Taking the old
  footpaths off the verges had left points and waves on the driveways. Each painted shape is read, worked out (driveway, front path, patio) and drawn
  from straight lines: 2,826 driveways to a street or lane, opening out 60 cm each side at the kerb; 96 that a house had cut in two joined up.
- **Front paths:** 177 go to a footpath, 569 now turn and join the house's own driveway, and 699 that led nowhere are gone. A painted driveway where
  somebody has built a real one is gone too (28).
- **Over the footpaths** (`inverloch-driveways.mjs`, `inverloch-driveways.json`): at 382 places a piece of the driveway goes up over the path and down
  again, 2.5 cm clear of it. A painted one is drawn with the ground's own material, so it's the ground's colour; 14 built ones are laid slab by slab in
  the colours they were built in. Laid once as the town opens (about 0.07 s in a test browser).
- **No cracks in the painted concrete.** They were the curly lines wandering about on it (`apply_no_cracks` in `tools/lidar/model_lidar.py`, `?v=18`).
- **After changing a footpath, a street or a ground picture:** the kerbs drop where the driveways are, so run `python3 tools/inverloch/kerbs.py`. A new
  footpath that crosses driveways needs its crossings: run `straight_drives.py` on the ground pictures from before this change.

## Moorooka: two things in the same space flicker (23 December 2026)

Ash, of the Med Hub: "It happens when two things compete for same space. Can you look around for all occurrences of this and try not to do in
future." When two surfaces lie on the same plane the phone can't tell which is in front, and picks differently pixel by pixel as you move. The dark
beam over the Med Hub's windows started exactly on the wall and had no underside, so from the footpath you looked up inside it, at its back and the
wall at once. All of Moorooka (1.86 million triangles) was searched: 152 places flickered, and each was looked at from where you can stand.

- **Every box is a hair bigger than it's asked to be**, 0.3 to 1.2 mm, a different hair from the box before: in the model (`tools/flicker/moorooka_boxes.py`
  patches it, `?v=100`; **run it again after a rebuild**), in `townShops` and at the car yards and bowls club (`townBowls`). So two built flush never match.
- **The big ones have a proper gap or an underside**: the Med Hub block's beams, panels and roller doors, the landings at the top of front steps, the
  train's yellow doors (they were on its windows), the base under a shop's front, workshop doors, the sale banners' four panels, and front doors on
  Beaudesert Road, which were on the same sheet as the shop glass drawn over them.
- **Two-part fences** (a base with a band on top): the base stops where the band starts. It ran up behind it, on the same plane.
- **`tools/flicker/check.js` finds them.** Give it a spot and a radius, or the whole town. Run it round whatever you've built, in Moorooka or Inverloch.
- **When you build something:** start a thing that sits on a wall 1 cm or more off it (2 cm if it's big or a strong colour); give a box you can look
  up into an underside; where two pieces meet, stop one where the other starts; and don't draw one colour over another on the same plane.

## Inverloch: walls you can't see through (22 December 2026)

Ash: "if I go hard against a building I can see through it. To avoid this add a slight repel just before the wall. So I can't notice it but it stops me seeing through the building".

The view doesn't start at your eyes: the model starts it 40 cm in front of them looking down, 73 cm looking level, and its corners are further out again, 88 cm on a phone held upright and
1.2 m sideways. You were stopped 35 cm from a wall, so the wall was behind the front of the view and wasn't drawn. Two things now:

- Within 1.6 m of a wall, on foot, the view starts at 30 cm (`bsNearWall` in `app.html`, as the scene is drawn). Not all the time, because the further out it starts, the less far-off things flicker.
- You're stopped as far off as its corners and 12 cm over (`bsRoom`): 48 cm upright, 63 sideways, 58 on a computer. It's worked out from the camera, so it suits whatever screen you're on.

Where there isn't that much room, through a doorway or between two posts, you still get as close as 35 cm, then you're eased back out 2 cm at a time (`slide` in `src/explore/collision.mjs`;
run `python3 tools/explore_collision.py --write` after changing it).

Pushing into walls all over town in a test browser, looking three ways from each: before, 49 of 63 views cut into the wall on a phone held upright and 44 of 63 sideways, up to the whole picture.
Now none of 48, and none of 21. Tests: `tools/test-inverloch-civic-collision.mjs`.

## Inverloch: footpaths joined up, and the newer ones (22 December 2026)

Ash: "Fix up footpaths". All of it is in `town.json`, done by `tools/town/inverloch_footpaths.py` (run once; now `town.json?v=06f7cdfa`), so the model draws
them, the map shows them and people walk along them. `tools/test-inverloch-footpaths.mjs` checks it.

- **Off the asphalt.** Paths mapped close to a street were laid on it, as the model's streets aren't quite the width of the real ones: about 1.1 km, on Regatta
  Place, Veronica Street, Blue Wren Way, Correa Place, Goroke Street, Ramsey Boulevard and the shared path beside The Esplanade and Surf Parade. The stretch along
  the street now keeps a set distance from its edge. Nothing else about them moved.
- **Joined up.** Toorak Road's was only in front of the houses built here from 50 to 73, in bits. Cashin Street's west side was mapped in pieces with 75 m and
  163 m missing. And where two paths met end to end on a corner there was a notch between them (30 of them): one of them goes round it now.
- **Built since they were mapped**, from Bass Coast Shire Council's project pages, 1.5 m of concrete each: Toorak Road and Venus Street from Ullathornes Road to
  Sandy Mount Avenue, Cuttriss Street from 2A to 62, and Edgar Street from Darling Avenue to the kindergarten.
- **Worked out, not known:** how far off the kerb the new ones run; that Toorak Road's changes sides at Cashin Street and Ocean View Court (the council has an
  island to cross at by each, and the pieces already mapped are on the south side between them); that Cuttriss Street's starts at The Esplanade; and that Cashin
  Street's gaps are one path. The islands aren't drawn: the pages don't say what size they are.
- **Left out:** Wilson Avenue has a footpath the council has renewed, but not which side it's on. Most of the older streets have none mapped, and none in the one
  free photo from the air, so they're still grass.
- Twelve seeded trees and three letterboxes that stood where a path runs now are cleared in `app.html`.

## Inverloch: the sound of the beach (22 December 2026)

Ash, number 10 on the ideas list: waves and gulls. `town3d/inverloch-beach-sound.mjs` makes them as they play.

- **Nothing to download or decode.** It's shaped from the two seconds of hiss the game already has for engines (`townSound`), so nothing loads or decodes in the middle of a game, which
  is one of the things that has dropped the Move stick. The nodes are made once, between thumbs; after that only numbers change, five times a second.
- **It never starts the sound itself.** `T.snd.live()` hands over the audio once the first tap has started it, as before, and nothing until then.
- **How loud:** by how far the water is, looked for in rings round you against the model's ground and the tide (a tenth of a millisecond, in a slow test browser), so it follows the tide. Ground under the tide has to be 22 m
  across to count, so creeks don't. Heard to 300 m for surf, 110 for the inlet, and 340 for gulls, which reaches the fish and chip shops. Past that it's taken off the air. Quieter in a car, a race or the boss fight, and
  it falls away as you fly up.
- **Which water:** surf west of Point Norman and out at sea, small waves up the inlet, some of each between (`surfAt`). By eye off the map, not measured.
- **The switch:** Settings, Time and graphics, Beach sound (`an3d-inv-beach`). It follows the game's volume as well.

Tests: `tools/test-inverloch-beach-sound.mjs`. To hear it apart from the game, give `makeBeach` an `OfflineAudioContext`.

## Inverloch: quiet sounds round town (25 December 2026)

Ash: "Add subtle noises around Inverloch relevant to surroundings, like netball, footy, stake park. Keep it lightweight and not loud." `town3d/inverloch-town-sound.mjs`, made the same way as the beach's.

- **What there is:** the footy (kicks, marks, the whistle after a goal, a murmur from the boundary), the netball (hands on the ball, the bounce, a few claps, the centre's whistle), the skate park (wheels over the joins, a pop
  off the box and a clack down), the scouts' fire, bowls clicking on the greens, halyards tinkling at the yacht club, cups outside Inlet and the bakery, and sparrows in four big trees. Nobody talks or shouts.
- **It follows the games you can see** (`T.players`): a thump is a kick, and the wheels are as loud as the kid is quick. The rest come round now and then, the bowls, cups and sparrows by day only.
- **Light:** no files, nothing downloaded or decoded. Made once, between thumbs. Two loops of hiss while you're by the games or the fire and none otherwise, and short notes that let themselves go. It works things out 20 times a
  second. Nothing plays in the main street.
- **Not loud:** `LEVEL` turns all of it up or down, and `REACH` says how far each gets (26 m for the fire, 170 for a kick). Out of a phone's speaker the loudest moment beside any of them is under the small waves on the
  inlet. Half that in a car, less again in a race or the boss fight, and it falls away as you fly up.
- **The switch:** Settings, Time and graphics, Town sounds (`an3d-inv-sounds`).

Tests: `tools/test-inverloch-town-sound.mjs`. To hear it apart from the game, give `makeTown` an `OfflineAudioContext`.

## People with arms and legs (23 December 2026)

Ash: "can you add arms and legs to the people. some missing legs".

- **Inverloch's own 300 or so** (the beach, the jetty, the streets round the clock) were a cone, a drum and a ball. `apply_limbs` in `tools/lidar/model_lidar.py` patches the built model: the same
  two sets of copies for body and head, better shaped, and two more, a pair of legs and a pair of arms each. They swing as somebody walks (`anLimbs`), and hang still on the ones standing about.
  Two more draws in all. After building the model, run that file again.
- **The walkers on the footpaths, every town** (`townWalkers`): their arms were put where their feet are, so they had none. Now each of the five parts hangs from its shoulder or hip.
  `townPlaneParts(colour, "person", look, true)` gives the legs as parts of their own. Everybody made with it has shoes.
- **Players' legs** still don't move as they walk: only their arms do.

**Players' own legs, later the same day.** Asked if players' legs should swing as well, Ash said "Yes but keep it low memory". You (once zoomed out) and your friends are made with `stride`, and `townStride` swings
the legs from the hips against the arms, by how far you've gone. Friends' arms and legs go by how far their drawing has moved since the last frame, so nothing more is sent. A giant takes a third as many steps.

- **Memory:** a pair of arms or legs is one shape used twice: the same numbers, and in Inverloch (whose `addParts` calls `onMesh`) the same copy on the graphics chip too. A player there takes 11.4 KB, down from
  15.2 KB when the legs were part of the body and each arm had its own; in Moorooka and Logan it's 16.5 KB. Two more draws for each player you can see, no pictures and nothing to load.
- The Mayor in Logan had his arms on the ground at his feet, as the walkers did. They hang from his shoulders now.

## Inverloch: driveways joined to the road (23 December 2026)

Ash, with a picture of a driveway on Toorak Road that ended 1.5 m short of the kerb: "Connect driveways properly in Inverloch".

- **106 built ones** (laid by somebody in front of a house) get a piece in their own colour from the front edge to the kerb, half a metre wider each side there. `join` in
  `inverloch-driveways.json`, laid by `installJoins` in `inverloch-driveways.mjs` just before the kerbs are finished, so the kerb drops where it sees one. A piece goes up over a footpath
  and up to the street by itself, and you walk on top of it (`T.pads`).
- **13 painted ones** are carried on in the ground pictures.
- **Worked out by** `tools/inverloch/join_drives.py`, from what's lying flat in the running town (`tools/inverloch/built_paving.js` makes the file) and the pictures. It paints on the pictures
  as they were before it (`git show eff4cd9d:town3d/inverloch-surface/...`). Then run `tools/inverloch/kerbs.py`. The ones it leaves: a tree or a house in the way, narrow front paths, strips
  that lie along the street, and more than 8 m.
- **A new house whose driveway stops short** needs that run again, or its own paving taken to the street's edge.

## Inverloch: built driveways, one clean shape each (24 December 2026)

Ash, with a picture of Albatross Drive: "Fix up the driveways around Inverloch". The pieces that joined the built driveways to the street (just above) went up over the footpath,
down again and up to the kerb, with a dark step down each side, and didn't line up with the paving they carried on from. All 120 are done again; the 2,600 painted ones were right already.

- **The shape** (`tools/inverloch/tidy_drives.py`, after `join_drives.py`): as wide as the paving where it starts, straight sides, opening out 45 cm each side over the last 1.1 m. `join`
  in `inverloch-driveways.json` is now [colour, how high the paving lies, lines across it from the paving to the street].
- **One even slope** (`layJoins`): each strip is a string pulled tight over the paving, the footpath and the street's edge. The grass is brought up to its sides in the ground's own
  material, as the kerbs' is, and you walk up it.
- **13 more** had a footpath running across on top of them (`UNDER`): the driveway goes over it now, in its own colour. And 9 Oceanic Drive's, where a footpath ends (`ENDS`).
- **22 Albatross Drive's** reached across 60% of its garage door. It's as wide as the door now (`DOORS`). By eye from the house as it's built here, not surveyed.
- **No grass across a far-off footpath:** the piece of a painted driveway that goes over a footpath is the ground's own picture, and a phone holds only the nearest four. Past those it was a
  green patch lying on the path. Each piece shows only while its picture is in.
- **On a bend** (24 December, after): one corner, on Albatross Drive, reached 65 cm past the kerb, as the street's edge had been taken as a straight line. `tidy_drives.py` pulls any corner that's past
  the kerb back to it, and puts a 1 at the end of that row, so the town doesn't look further for the street. A test measures every corner against the kerbs' plan. 100 more painted ones were
  looked at too, picked at random: all right.
- **To run it again:** `built_paving.js` on the running town, `join_drives.py`, then `tidy_drives.py` (it won't run on its own work: `git show edf4ec5:town3d/inverloch-driveways.json` has what it started
  from). Then raise the `?v=` of the JSON in `app.html`, which is the start of its sha256.
- **The drives of the homes for sale** (`sale`, from `sales.py`) are laid the same way.
- **What it costs:** 32,000 triangles in 48 parts for the whole town, of which only the squares near you are drawn. Worked out once as the town opens (0.25 s in a slow test browser). No pictures.

## Half the street-parked cars are in driveways, in Moorooka and Inverloch (23 December 2026)

Ash: "Move about 50% of cars in Inverloch and moorooka to be in driveways rather than parked on the side of the road. Leave Logan untouched".

- **Moorooka: 1,012 of 2,025** cars parked along a street; **Inverloch: 209 of 418.** The same cars, moved (same colour, same place in `cars`), so there's nothing more to draw. Logan's are as they were.
- **Which:** the ones parked across somebody's driveway first (262 and 66), then by a hash. Each goes to the nearest free driveway, 40 m off as a rule in Moorooka and 62 m in Inverloch, 164 m at most.
- **Where:** driveways are read off the ground plan. The whole car is on paving, lined up with the drive, at least 4.2 m in from the kerb so the footpath's clear, and off every building, fence, tree, yard thing and other car.
  26 places in something only the app knows about (its own houses, or a steep drive) were thrown out by a check in the running game. Three in four are nose in.
- **Tools:** `tools/ground/driveway_cars.py`, with `driveway_cars.js` for the check in the game. `drivewayCars` in `counts` says how many are done, so running it again does nothing.

## Hitting cars and walls, the same in every town (23 December 2026)

Ash: "Check the collision is consistent across the 3 models. Works best in Inverloch. Use that but turn handbrake on parked cars but don't do this if it uses a lot of memory or will cause lag. This should mean
they still move but have some resistance. Make my car more effected by collision so it's roughly 50% of standard physics for my car. Decrease the effect on other cars so they get around 120%".

- **Checked by crashing the same way in each** (square on, a metre off centre, side on, at 35 degrees, with and without the throttle, into the traffic, and at walls 0 to 70 degrees). Car on car was one piece of code
  already and gave the same numbers. **Walls weren't:** Logan only looked at points of the car against its buildings, so corners went in. It has real outlines now (`townLoganSolid`: `T.carWalls` and `T.footWalls`),
  made for each 50 m square as you come to it and dropped after 300 squares, as there are 170,000 buildings. On foot too: 484 walks at 160 buildings, none got in.
- **A hit is two real bodies** (`crash` in `townCar`): weight, where they touch, how fast that spot closes, a spring of 0.3, scraping of 0.2, and both turn. What it does is then scaled by `SHOVE`: 0.5 to you, 1.2
  to them. At 13.5 m/s into a parked car, a real one is left with 5.1 m/s, you with 9.3; theirs goes off at 9.8, for a real 8.2.
- **You're affected in three ways:** the speed, a turn when it's off centre (`car.knocked`, gone in about half a second), and the engine at 0.4 for up to 0.7 s (`car.winded`): it used to have your speed back at once.
- **The handbrake** (`HANDBRAKE`, 8 m/s2 along the wheels, 9 across) is on for anything parked; a car out of the traffic rolls (`ROLLS`, 4 along). Leaning on one, you feel its whole weight. They're four numbers: no memory,
  and nothing worked out until you touch something.
- **To change it:** `SHOVE.me` and `SHOVE.out`. `BS.town.car.shoveK` is the same object, for trying it live. Tests: `tools/test-inverloch-pushed-cars.mjs`.

## Moorooka: tap a shop, and hours on the doors (23 December 2026)

Ash: "Add slightly more detail to business around moorooka. Real detail not invented", then "I should only see the shop info screen if I click it and I'm close to the shop".

- **The card is Inverloch's** (`inverloch-shops.mjs`, below), over Moorooka's fronts (`moorooka-shops.mjs`): 348 businesses, from `MOO_FRONTS`, each with its name, what it is and its address. It has
  Brisbane's clock and Queensland's public holidays, the Ekka Wednesday included.
- **Close by only, in both towns:** the card opens when you're within 5 m of the front (`CLOSE`; it was 8 until Ash, the same day, "make it 5"). From further off a tap walks you there.
- **`DETAILS`** has the rest for 43 of them: hours, phone number, website or a line about it, each with `s`, who said so. **Nothing in it is a guess.** Days nobody gave hours for say "Not given" (`u`). A
  shop nobody has said anything about has no more than its name and address.
- **Where they came from, 23 December 2026:** the business's own website (Greencross, Commonwealth Bank, H&R Block, QML, Snap Fitness, Starbucks); Queensland Health's service finder (Inline Physio, Harry's Optometrist,
  the chiropractor, Moorooka Dental Care's number); healthdirect (TerryWhite, the Medical Hub, David Stephensen); the Australian Good Food Guide (the Biltong & Jerky Shop, the Willow's meals); Must Do Brisbane (Roo
  Kitchen, Botanicafé's number); Grocerize (Woolworths, Monday to Thursday only). From before: OpenStreetMap and Explore's list of places to eat (`MOO_FOOD`, 16 November 2026) and the Hey Moorooka
  guide (November 2026). **Not Google listings: their terms don't allow a copy.**
- **They disagree about:** Moorooka Dental Care (8 or 9 am, so it says to ring). Starbucks lists seven rows without days: five the same, taken as Monday to Friday.
- **On the doors** (`doorPart`): the street number over the door and a plate with the hours and number, for shops with a glass front and something in `DETAILS`. The facts are real; where they sit on the door
  is ours. One 1024-wide picture and one more thing to draw, for the whole street.
- **To add or fix one:** its line in `DETAILS`, by the name on its sign. `node --test tools/test-inverloch-moorooka-shops.mjs`.

## Inverloch: the junction outside the bakery, and the bakery to size (23 December 2026)

Ash, with a picture of Williams Street coming down to Hopetoun and A'Beckett Streets: "Fix this road", and of the bakery: "Check the size and building layouts near the bakery for
accuracy. Also the colours used". Checked against Street View of October 2025 ([the junction](https://www.google.com/maps/@?api=1&map_action=pano&pano=vgR-PcvhA5teCo03Xq56vw&heading=215) ·
[the bakery](https://www.google.com/maps/@?api=1&map_action=pano&pano=nMjMZ_PGvUCeNyAvYJ-PKw&heading=262) · [the corner](https://www.google.com/maps/@?api=1&map_action=pano&pano=atfzrXTI8hlRpWYXmHOeyA&heading=330))
and the satellite picture of 2026. Linked only: nothing in the game is traced from them, and places and sizes are by eye, good to half a metre or so, fitted to OpenStreetMap's streets and walls (ODbL).

What was wrong, and what it is now:

- **The street was pinched to 8 m outside the bakery** (`town.json`'s two one-way lanes overlap where they part), so the kerbs stuck out into it. It's 13 m: the kerbs in
  `invCentreFootpaths` stand back where they are, with asphalt out to them (`widen`). `T.kerbs.leave(ring)` keeps the town's own kerbs out of a place that has its own.
- **Three small grey islands and two green ones.** `town3d/inverloch-junction.mjs` draws all five: the long one in front of the bakery (twice the length it was), the round one with its bluestone
  planter, and Ramsey Boulevard's gardens. The model leaves its own out (`anOwnIslands`, `apply_own_gardens` in `tools/lidar/model_lidar.py`). A car in the middle of any lane clears them by
  half a metre or more; the tests check it.
- **No lines past the bakery.** `LINES` in the same file: the middle down to the island, its painted nose, a bike lane each side up to High Street, dashes past the islands, A'Beckett's middle. The give way
  lines at Hopetoun and A'Beckett are as they were (the model's and `road-lines.mjs`'s).
- **The bakery had 8.4 m of its wall; it's 6.4 m,** the agent's 10.5 m. OpenStreetMap's outline runs 4 m past the building's end, over the bakery's yard, so that corner is cut back in
  `town.json` (building 16; `INV_TOWN` too) and the yard drawn: iron fence, bins, tables, an umbrella. The model knows that building by its middle, which moved (`apply_corner_middle`).
- **Colours:** Stockdale & Leggo's red band along the verandah, with its name on the black one round the corner and a plain black parapet above; the brick a darker red; brown paving under the
  verandah; bark, shrubs and tussocks where there was lawn; a coast banksia on the point.
- **In front of The Nest and the surf shop** it's angle parking, not lawn and square bays. (Since 27 December 2026 there's a loading zone outside the bakery's half of The Nest: "The Nest's front", at the end.)
- **The Local's wall** has a wave of our own on it. The real one is an artist's, so it isn't copied.
- **Not checked:** the backs of the shops, how high anything is beyond comparing it with a person or a door, and the exact line of the kerbs.

8,000 triangles in three pieces for the junction, and nothing loads or changes as you play. Tests: `tools/test-inverloch-junction.mjs`, `test-inverloch-williams.mjs`, `test-inverloch-shopping-footpaths.cjs`.

## Inverloch: the bakery's way in, and Paul the Pieman's tables (24 December 2026)

Ash, with Street View of October 2025 and a 2021 picture of its corner: "Fix bakery and vacant lot", then "Make it so I can walk up and down a Beckett street on the footpath uninterrupted. The tables get in the way".

- **The bakery** (`inverloch-williams.mjs`): its doors are on the slant across the corner, set back between two brick piers under the square corner of the roof. `ENTRY` is where, and `town.json` has that corner cut off
  the walls, so you can stand in there. The model knows the building by its middle, which moved with it (`apply_corner_middle`, model `?v=42`), or its own awning comes back over the window. The street has the
  arched board; the second one is round the side over the way in, as in the 2021 picture. The red board on the side wall is ours, in place of a drinks company's.
- **Its yard** is open concrete to the footpath, with the black iron fence and gates `BACK` 4.8 m from the street, worked out by eye from the 2025 picture. They were on the street line.
- **The vacant lot in the 2025 picture is where The Nest is now.** It stays: a clinic gives its address as The Nest, Level 1, 1A Williams Street, and Sunni Rae is in it (below).
- **Paul the Pieman's tables** stood 1.5 m off his windows, in the middle of the path, with 1.4 m left beside the garden bed. They're 0.98 m off now, and the street light in the middle of the path near
  Alma Street is at the kerb. A walker 0.51 m round, pushed in a straight line down the middle of each footpath both ways, never stops: the pub's side from Alma Street to Williams Street, the other from Reilly
  Street to Williams Street. Hugging the wall still catches on real corners (the building west of the fenced block stands forward of it).

## Inverloch: Williams Street's shops (23 December 2026)

Ash: "Look for shops on william street and draw them more accurately in inverloch", then "include the bakery". `town3d/inverloch-williams.mjs` has all of them, in place of the model's boxes and made-up fronts:

| | |
|---|---|
| 3 | A Slice of Paradise Bakery (6.4 m at the end of the corner building's wall; Stockdale & Leggo has the first 10.5) |
| 1A | The Nest: Sunni Rae, The Oak Clinic (suite 2), Bass Coast Therapy (level 1) |
| 1 | Serious Surf Stuff |
| 9 | the Invy Cafe, Al Mare, and Al Mare Bar |
| 11 | Inverloch Childcare (`inverloch-childcare.mjs`) |
| 6 | Ray White |
| 8 | Inverloch Fishing and Outdoors, Gather & Devour |
| 10 | The You Project, Shade & Honey (10A), Blue Salt Jewellers (10B, upstairs) |
| 12 | the old post office arcade |
| 14 to 16 | Bendigo Bank, the vet, the Chutney Bar, the foot clinic with Ortho Advantage, The Break Massage, the Red Cross shop |
| 18 | Inverloch Cabins (`inverloch-cabins.mjs`) |

- **From looking, drawn by hand:** Street View of October 2025 ([bakery](https://www.google.com/maps/@?api=1&map_action=pano&pano=nMjMZ_PGvUCeNyAvYJ-PKw&heading=270) ·
  [surf shop and 8 to 10](https://www.google.com/maps/@?api=1&map_action=pano&pano=essudwRUqwUemjMvLS87dQ&heading=270) · [12](https://www.google.com/maps/@?api=1&map_action=pano&pano=XpFOMAd6CcKp898ewjqpYg&heading=75) ·
  [cafe](https://www.google.com/maps/@?api=1&map_action=pano&pano=u-cs7H54WNJont1W8AHMeg&heading=270) · [14 to 16](https://www.google.com/maps/@?api=1&map_action=pano&pano=sF2t2pTcSPR3QCXCpMhIHg&heading=82)). Linked only:
  no picture or measurement from it is in the game. Sizes are by eye, fitted to OpenStreetMap's walls. Names are in plain lettering, not logos, and there's no red cross on the Red Cross shop: the emblem's protected by law.
- **The Nest** opened after those pictures: a permit for shops and offices at 1A (PDPLANPER-2024/002125, February 2025), and Sunni Rae's move there on 8 October 2026. Its front was from one photo, on
  the [Visit Inverloch Christmas page](https://www.visitinverloch.co/christmas-in-inverloch), till Rod photographed it ("The Nest's front", at the end). A shed the model had behind it is gone.
- **Who is where, checked 23 December 2026:** Dot + Lu left 12 for 17B A'Beckett Street (its own site and Visit Inverloch), and nobody was found to say who has 12 now, so **12 has no name on it**. Green Heart at 8 is
  Gather & Devour. Its sign's look is a guess: only its name and that it does breakfast, lunch, dinner and wine are from its own site.
- **The ones that were missing** (26 December 2026. Ash: "Add the missing businesses on Williams street"), each from its own website unless it says:
  - *Inverloch Cabins*, 18: the building was there with no name and no card. It's drawn again off Street View (below, with the other places of its kit). Its phone number is off its own sign.
  - *Shade & Honey*, 10A, a gallery, shop and workshops, opened on 10 December 2026. It has the front Zen Nails had, and Zen Nails is at 10D A'Beckett Street now, where Rod's photo of 24 December has its sign. No picture of the gallery's front turned up, so the board there
    has its name in the thin capitals of its website. It's by appointment only till 2 January.
  - *The Oak Clinic* and *Bass Coast Therapy*, in The Nest: their names are on plain plates on the glass of the middle doors, where Rod's photos have a list of who's there (too small to read). A tap on the right-hand side of the doors opens Bass Coast Therapy's card (it's upstairs), and one on the left The Oak Clinic's.
  - *Ortho Advantage*, 14A: in the foot clinic's rooms on Tuesdays. Street View has its name on the end of the clinic's board, where the model said PODIATRY. It's on the clinic's card, not one of its own, as it's one day a week in the same room.
  - *Al Mare Bar*, 9, and *Inverloch Childcare*, 11: both were drawn, and only had no card. The bar's listed apart from the cafe on Visit Inverloch; the childcare centre's hours are the national register's.
  - *Looked at and left out:* Connect Grow Thrive (its own site says 8 Ramsey Boulevard), Lesa Nails (Zen Nails' owners' other name), Forster & Co and the Pop-up Art Co (gone), Sukha Clinic (shut for now), Laura Elizabeth Photography and Mac&Moff (no shop here), and
    a few that only a bare listing puts here.
- **The cafe** stood 6 m too far back: OpenStreetMap's outline there is another building. In life it's right on the footpath, but the model's path is itself about 5 m too far from the road there, so the cafe is behind that path with
  concrete out to the kerb. The childcare centre behind it is still a plain box.
- **2 to 4 is as it was,** from Ash's own photos of 14 December 2026, which are newer.
- **If the file can't be loaded** the older `invWilliamsRetailDeck`, `invWilliamsHighShops` and `invWilliamsSouthHigh` (the clinic behind 12 always comes from that one) and the made-up fronts come back.
- 11,000 triangles in five pieces, and one picture for every sign and window (2048 x 800, or two thirds of that on a phone). It's nearly full: `AH` makes it taller.
- **To move or change one:** `FRONTS` has each front's two ends, `BODIES` and `THINGS` what you can't walk through. Then run the flicker check and the walks again. Tests: `tools/test-inverloch-williams.mjs`.

## Inverloch: tap a shop (22 December 2026)

Ash, number 7 on the ideas list: tap a shop for its hours, its phone number and directions. `town3d/inverloch-shops.mjs` has all of it: 59 shops and places, the
card, and what a tap lands on. Nothing is looked up as you play.

- **Tapping.** `F.on.clickGo` (a quick tap, or a click with Simple controls) asks `T.shops.tap` once it knows no car or person is under the finger. Each shop has its front as a line along
  the wall (`f`); the tap counts on the wall, or on the name board 2.6 m out, from the street side, up to 45 m off and with nothing in between. Within 5 m the card
  comes up; from further off you walk to the shop (Ash, 23 December 2026). Any other tap puts the card away, as do Esc, ×, and walking 9 m off.
- **The sticks.** No touch or pointer listeners of its own. With a thumb on a stick a tap opens nothing and the card doesn't come or go. The card is laid over the
  view, so the page keeps its size.
- **Telling people:** a line on the phone's welcome card, and one in the controls list on a computer. No pop-up note (Ash, 26 November 2026: "The toasts are often annoying").
- **Open now** goes by Melbourne time, not the player's own, and knows Victoria's public holidays. On one of those it only says open or closed if the shop has said what it does.
- **Where the details came from** (`s`, printed on each card with the date): the shop's own website where it has one that gives them; else the Visit Inverloch guide
  (visitinverloch.co), Visit Bass Coast, newsXpress, Travel Victoria, Localsearch, Motel on A'Beckett's dining page, or OpenStreetMap. **Not Google listings: their terms don't allow a copy.**
  34 have hours and 42 a phone number. Where nothing was found the card says so.
- **To check them again:** go down the list, open each `w`, fix `h`, `p` and `x` (one-off days), and change `CHECKED`. Holiday hours in `x` are TerryWhite Chemmart's for December 2026 and January 2027.
- **To add one:** a line in `SHOPS`. `f` runs along the wall with the street on your right. What it is (`k`) also gives it its yellow button's words (`ASKS`). `node --test tools/test-inverloch-shops.mjs` taps every one.
- **The GPS** lists them too, by name or by what they are (`as` has other words for each), in place of the older names under "In the town centre".
- **Doubtful, as the websites and the signs disagree:** The Larder gives 10H A'Beckett, where the model has Vaughan's Cafe Deli. The model's Drift
  is Ray White now (Ash, 23 December 2026), 6 Williams Street by Visit Bass Coast. Which window at 14 to 16 Williams Street is whose goes by the street numbers.

## The pencil's close button, a road without lines, and Your character first (23 December 2026)

Ash, with a picture of the pencil's button showing through under its tools: "Fix btn under menu. Make it just a close btn to turn off", "I want to be able to draw a road without lines", "Move adjust character
to top of settings", and "'Like Google Maps.' Rather than the word simple". In every town:

- **The tools have a cross** (`bsAdminX`) beside Save. The pencil (`bsEditBtn`) is out of sight while they're open, and back when they close.
- **Road** has Lines or No lines in Inverloch, remembered on the device. No lines puts `n: 1` on the stroke (`{k: 2, w, p, n: 1}`): `tidy`, `lines` in `townEditsShim` and
  `tools/town/add_edits.py` know it, and the Worker keeps whatever it's sent. In Moorooka and Logan a drawn road never had any.
- **Your character** (what you play as, your name and colour, your height) is the first thing in Settings, over New to check.
- The Simple controls were called Like Google Maps from here, and **Use mouse** since 24 December 2026 (Ash, with the name crossed out: "Call it use mouse"): on the start card, in Settings
  and in a car's list of keys. A phone has no choice, so it doesn't show there. In the code it's still `gmaps` and `bsSimpleCtl`.

## Inverloch: the shops' awnings, windows and signs (23 December 2026)

Ash, on Hopetoun Street: "Fix overlapping objects and scan for other occurrences", then of the long verandah on Williams Street "Another doub render. Scan plz for more". The model draws every shop
within 420 m of the clock from one recipe, so one mistake was on all of them. All of these are patches on the built model (`tools/lidar/model_lidar.py`):

- **Awnings** (`apply_awnings`): the slab ended exactly at the front of the board that hangs on it. It stops 4 cm behind it now, and its back goes 5 cm into the wall. The board has a top and an underside.
- **Windows** (`apply_windows`): the bars down the glass, and everything on the shelves, were at one depth. Bars are 2.4 cm in front, and things on a shelf take turns 1.2 cm apart.
- **Splitter islands** at the roundabouts (`apply_windows` too): the grass is 2 cm proud of the kerb, not level with it.
- **Smaller ones the check found:** porch posts flush with the front of the deck, the band round a moored fishing boat (`apply_bits`), Alex Scott's parapet level with the roof behind
  it, the hotel's skirting at its corner, and the edge of the Hub's roof.
- **`FLICKER_EACH=3 node tools/flicker/check.js inverloch ...`** looks at three places for each pair of colours, not every one. 500 m round the clock took 15 minutes without a graphics chip, not hours.
  Left as they are: views from inside Rescue 31's hull and inside a wall, where nobody stands, and specks under 100 pixels.

The angled bays outside Inlet Fish & Chips (`bays` in `invCentreFootpaths`) lean the way the traffic on that side comes: `skew` is negative for a row that runs from a to c with the traffic. Ash:
"Abeckett St parking gone American". All 1,697 parked cars were checked against the street beside them: those four were the only ones on a street the wrong way.

And the shops at the corner of A'Beckett and Williams Streets (`ROWS` in `app.html`). Ash: "Move the veradana up a bit more, more the sign with it. Around the corner aswell. Slice bakery, make the
sign straight".

- `up` on a row lifts its verandah and signs (0.42 m here; the hotel across the street keeps its own).
- `level` on a shop puts everything over the glass at one height, the footpath's half way along it. Everything there follows the ground at each corner, and Williams Street climbs 1.2 m past these
  shops, so their signs leaned with it. Each shop is a step up from the last.
- `post` stands a row on its own posts, at the verandah's front edge. The model's own posts there are gone (`apply_corner_posts`): they stopped half a metre short of the verandah.
- **Ray White Inverloch** is where the model had Drift (Ash: "Drift Inverloch should be ray white"), in plain lettering, not its logo.

## Inverloch: less lag in the main street, and quicker to open (22 December 2026)

A phone draws each piece of the town by itself, twice where it casts a shadow, and that's what it runs out of time for before the triangles. Counted at
Medium graphics, where a phone sits, looking six ways round the town centre and Bayview Avenue:

| | before | after |
|---|---|---|
| pieces drawn a frame, average | 852 | 439 |
| the worst way to look | 1,258 | 548 |
| triangles, average | 2.1 million | 1.8 million |

Pictures of 24 places before and after, clouds held still, are the same but for what moves.

- **The app's own pieces are joined up** (`town3d/join-parts.mjs`). Everything added with `addParts` (each house, fence, awning) was a piece of its own.
  From the start of the town's set-up to the end the plain ones are held back, then go in as one piece for each finish in each 480 m square: 568 became 124.
  Not joined: pictures, glowing things, road paint, asphalt, `onMesh`, metal, anything parked out of sight, and lists marked `apart` (**mark anything that moves
  every frame**). Handles still work: a joined part that's moved, lit or removed later is taken out of its big piece first, which is slow.
- **Two footpaths were 430,000 triangles** and nine seconds of the opening, in a slow test browser: the car park by the surf club and Outrigger Reserve's
  path (`surf-club-landward-arrival.mjs`, gone since 23 December 2026, and `outrigger-public-path.mjs`). They halved each triangle until it fitted the ground to a millimetre, and where the
  ground steps up to a road it never does, so they went on halving along every kerb. They stop at 45 cm now: 30,000 triangles, 0.4 s.
- **What's too small to see isn't drawn** (`smallThings`): less than a pixel and a half tall on the screen. About 160 pieces from the main street.
- **The moving things at 11 Norman Road** (124 pieces, 1.4 km from the shops) were moved and drawn every frame from anywhere. From 900 m they rest.
- **What's been put away isn't drawn.** Parts given a matrix of noughts sat at 0, 0 and still cost a draw each when that was in view: 145 of them looking west
  along Bayview Avenue. Fewer shadows too: not from flat signs on walls, nor the trim of parked cars, whose bodies cast the same one. Parked cars go to
  their simpler selves at 90 m, not 120, at Medium.
- **The model** has three more hand patches, all from `tools/lidar/model_lidar.py` (`apply_insides`, `apply_unplaced`, `apply_cars_near`; `?v=16`), so a
  rebuild gets them back by running that tool.

Opening it, from the tap to playing, went from about 20 s to 11 in the same slow test browser (nothing loaded from the network). Tests: `tools/test-inverloch-join-parts.mjs`.

## Inverloch: the shops' footpaths, tidied up (22 December 2026)

Ash: "Look around for broken footpaths 2 in the areas we've been adding businesses and fix. Some is already doubled up. Clear and fix if
looks broken." The new paths on Williams and A'Beckett streets had been laid over the model's own mapped ones, and The Local, 12 and 14 to 16
Williams Street, the Esplanade Hotel's corner and Ramsey Boulevard were each in several pieces. The older paths are cut out now
(`INV_PAVE_CLEAR`) and each place is one piece from the wall to the kerb (`invCentreFootpaths`). How it works, and what to look out for when
adding a shop with paving in front, is in [inverloch-footpaths.md](inverloch-footpaths.md): in short, clear the model's path first, lay
one piece, and don't add a slab of its own for each shop.

## Inverloch: where people walk, Reilly Street's kerb, the Espy's road line and Rescue 31 (23 December 2026)

- **People** (Ash: "In Inverloch now the footpaths have been updated, update how the pedestrians walk"). They paced lines 2.2 m out from the old
  shopfronts, by then through parking bays. `inverloch-walks.json` is every footpath in town as joined-up lines, 44 km in 35 KB: round the centre it's worked
  out from what the town really has on the ground, elsewhere from the mapped footpaths, cut at every street. **After changing a footpath, run
  `tools/walkers/inverloch_surfaces.js` and `inverloch_walks.py` again and raise its `?v=`** (`tools/test-inverloch-walks.mjs` checks both). `townWalkers` takes
  any way at a join, keeps left, and keeps ten people (six on a phone) within 190 m of you. Eight of the model's own people stood on asphalt and are left out (`strays`).
- **Reilly Street across from FoodWorks** ("Fix footpath and car"): the town centre's street was narrower than the model's where they meet, so its kerbs
  stopped 65 cm (west) and 26 cm (east) out in the road. They ease out over the last 13 m (`reillyLayout`, `join`). The yellow car was right; the kerb wasn't.
- **A'Beckett Street outside the Esplanade Hotel** ("Fix this road line"): the centre's edge cut a dash to a stub. `invABeckettJoin` lays the whole of it.
- **Rescue 31** (`townSesParts("boat")`): rebuilt from Ash's photo from above. The back deck is open now, 62 cm down, so the boat lifts and noses up less at
  speed: keep its floor (`FLOOR`) over the water if you change how it rides.

## Inverloch: the big roundabout's approaches (23 December 2026)

Ash, with four pictures of Powlett Street's roundabout and the highway either side: "Fix how the road connects and the lines", "Fix grass rendering on concrete",
"Barrier is too high", "I don't like the gravel look, use grass or road as appropriate".

- **What was wrong:** the islands were pale concrete 0.6 m over the road (so the ground didn't come up through them), each side's lines came from a different place and
  didn't meet, and where two lanes became one road the asphalt pinched to 5 m.
- **`tools/inverloch/approaches.py`** works it all out from the streets' own points: the asphalt that rounds the outside edge off, the islands (what's left between the
  lanes, 0.3 m clear, noses ended where they're 0.6 m wide) and the edge lines (0.5 m in from the asphalt's edge, handed over to `invBassHighway`'s at x -868 and -570).
  It writes `town3d/inverloch-approach.mjs`, built by `installApproach` in `inverloch-streets.mjs`, and `tools/inverloch/approach-edges.json`, which `road-lines.mjs` paints.
  **After changing a street round there, run it, then `road-lines.mjs`, then `kerbs.py`.** `--plot out.png` draws it.
- The islands are the lawn's own material, 15 cm over the road with a kerb. The model's own splitter islands there are left out (`globalThis.anOwnIslands`, bundle patch
  `apply_own_islands` in `tools/lidar/model_lidar.py`).
- The one-way halves of Powlett Street and Inverloch-Kongwak Road are 8.5 m wide in `town.json` (they were 5), the width of the road they join. The traffic keeps left in them.
- The Kongwak road has edge lines all the way north, as the highway does.
- **`HOLLOW`** in the same file: a hole in the asphalt between three lanes at the end of A'Beckett Street, where the pale ground showed.
- Tests: `tools/test-inverloch-road-paint.cjs` (no gap in a line, no line on an island, no hole between the outside lines) and `tools/test-inverloch-highway.cjs`.
## What costs a phone the most, and lighter shadows (23 December 2026)

Ash: "Do a memory scan for me on what causes lag. I'm interested in shadows. Can we dial that down on anything other than ultra". Counted with
`node tools/usage/town-cost.js <port> <town> <level>` (every picture, shape and draw the page hands the graphics chip, at phone size, averaged over nine views on foot; Logan's is
from where it starts). It counts work, not frames a second: the test browser has no graphics chip of its own. MB are the graphics chip's.

| | draws a frame (for shadows) | thousand triangles (for shadows) | pictures, MB (shadows) | shapes, MB |
|---|---|---|---|---|
| Inverloch Low | 182 | 1,057 | 121 | 124 |
| Inverloch Medium | 319 (124) | 1,558 (450) | 169 (32) | 126 |
| Inverloch High | 350 (130) | 2,011 (535) | 265 (128) | 150 |
| Inverloch Ultra | 372 (127) | 2,046 (538) | 265 (128) | 152 |
| Moorooka Low | 106 | 646 | 248 | 98 |
| Moorooka Medium | 242 (106) | 1,248 (520) | 300 (32) | 117 |
| Moorooka High | 280 (117) | 1,640 (574) | 331 (32) | 157 |
| Logan Low | 358 | 1,588 | 56 | 132 |
| Logan Medium | 404 (40) | 3,437 (708) | 88 (32) | 191 |

On top of that, how many dots are drawn: Low is 1 dot for each point of the screen each way (0.6 in Inverloch), Medium 1.15 to 1.3, High and Ultra 2, so High draws 2.4 times as many as
Medium.

**Shadows** (`tools/town/shadows.py`, patched into the three models; run it again after a rebuild):

| | before | now |
|---|---|---|
| High, Inverloch and Logan | 4096 points across, 128 MB | 2048, 32 MB (Moorooka's already was) |
| Medium, every town | 2048 over 180 m, 32 MB | 1024 over 110 m, 8 MB |
| Inverloch Medium, drawn for shadows | 124 pieces, 450,000 triangles | 86, 411,000 |
| Moorooka Medium | 106, 520,000 | 72, 452,000 |
| Logan Medium | 40, 708,000 | 25, 629,000 |

**Two Ultras** (Ash, 25 December 2026: "I want a new graphics setting. Ultra with high quality shadows. This should be what it is today ... A mobile should not be able to select this. Then create ultra
standard. On ultra standard, I want the shadows to use the lighter shadows from medium/high"). Inverloch's Ultra on a phone took 413 MB of the graphics chip while it opened, 128 of them for shadows, and his iPhone died opening it
(the crash notes, 24 and 25 December). *Ultra standard* takes 292. To the model both are `ultra`: the page only tells it how big the picture for the shadows is (`anUltraShadow`: High's 2048 on a computer, Medium's 1024 on a phone), and
`T.pair.lock` is `"ultra"` for both, so ask that, not `initialPreset`. A phone saved on Ultra is moved to Ultra standard (`invGraphics`), and *Ultra with high quality shadows* isn't in its list. Tests: `tools/test-inverloch-ultra.mjs`.

**Moorooka's two Highs, the same way** (Ash, the same day: "Do the same thing for shadows that an agent is doing for Inverloch now"). Moorooka has no Ultra, so it's High that's two: *High with high quality shadows* is High as it was
(2048 over 180 m, 32 MB), for computers only, and *High standard* has Medium's shadows (1024 over 110 m, 8 MB). Both are the model's `high` (`anHighShadow`), and `T.pair.lock` is `"high"` for both; `T.pair.chosen` says which, and it's kept
as `std` in `an3d-moo`. A phone fixed on High is on High standard. Auto on a computer keeps High as it was. From one to the other nothing's built again (`sunSize`). Tests: `tools/test-inverloch-moorooka-highs.mjs`.

Ultra with high quality shadows is as it was. At Medium a point is 10.7 cm, where it was 8.8, so an edge looks about the same; shadows end about 95 m ahead of you, not 130. Set when the level is, never in the
middle of a game.

**Next, if it still lags:** Moorooka's pictures (351 of them, 248 MB even at Low: its ground alone is three of 21 MB and a run of 1024s). The updates that cut those came out on 14 December 2026 when the
stick dropped, so one at a time, each tried on Ash's iPhone.

## Inverloch: what's behind you isn't drawn (24 December 2026)

Ash: "Do a lag check of Inverloch model. What could we remove or optimise for best wins", then "Do 1 2 4 6 ... This is a high risk update". Counted at phone size on Medium, looking four ways from three spots
in the shops, 1.88 million triangles went to the graphics chip each frame and 0.4 million of them were in view, or near enough to throw a shadow you'd see. The four parts are separate pull requests, **each merged by
itself and played on Ash's iPhone before the next** (the 14 December rule in `CLAUDE.md`). This is the first.

- **What was wrong:** three.js leaves a piece out only when all of it is off the screen. All the streets were one piece (193,000 triangles), the buildings were 900 m squares, and the pieces
  `join-parts.mjs` makes are 480 m ones. Its note there says they're light, 250,000 triangles in all; there's a lot more in them now.
- **Blocks** (`apply_blocks` in `tools/lidar/model_lidar.py`, model `?v=37`): as each piece is made, one with more triangles than a limit is halved across its longer side until every block is under it, or is small. What the app
  adds: 9,000 triangles, 110 m. Buildings: 12,000, 150 m. Streets and their paint: 16,000, 200 m. Smaller blocks drop more triangles but are more pieces to draw. Handles still work: a part's blocks move, glow and go together.
- **Left whole:** anything with an `onMesh` (kerbs, driveways, the construction worker's ground), see-through things, and the ground itself.

| Medium, phone size, average of 12 views in the shops | before | now |
|---|---|---|
| triangles a frame (with shadows) | 1.92 million | 1.39 million |
| pieces drawn a frame (with shadows) | 354 | 388 |

The batches, below, more than takes the extra pieces back. Cutting takes about 0.4 s of a 50 s opening in the slow test browser. Test: `tools/test-inverloch-blocks.mjs` (every triangle in one block, unchanged, in the order it was in).

## Inverloch: parked cars and far trees, drawn in batches (24 December 2026)

The second of the four (Ash: "Group parked cars and far trees into bigger batches" was number 2). Merge it once the blocks above are fine on his iPhone.

- **Cars** (`apply_batches` in `tools/lidar/model_lidar.py`, class `anCars`, model `?v=38`): 1,800 cars stand in groups of about 15, each group its own pieces: a quarter of all a phone drew. Each group still picks its level from its own distance, so
  every car looks as it did, but the groups only hold the cars' places now. All of a kind at a level are drawn as one, 15 pieces at most. The list is written again only when a group changes level or a car is moved, hidden or put back:
  some KB of numbers, no picture and no shader. `parkedSets` is what to change; never the drawn ones (`anCars`).
- **Trees** (`anTrees`): they stand in 650 m squares. Where a kind is at its farthest level in all four of a square of squares, one piece made at the start draws them. **How far off a tree changes isn't touched**
  (Ash, 2 December 2026, chose to leave that).
- **Checked** on one page, drawn in batches and then a group at a time, 24 views: the same to the pixel in 20 of them, and under 120 pixels of car glass a shade apart in the other four.

| Medium, phone size, average of 12 views in the shops | before both | blocks | and batches |
|---|---|---|---|
| triangles a frame (with shadows) | 1.92 million | 1.39 million | 1.46 million |
| pieces drawn a frame (with shadows) | 354 | 388 | 311 |

(Triangles go up a little: a batch is drawn if any of its cars are in view.) Test: `tools/test-inverloch-batches.mjs`.

## Inverloch: shapes packed smaller (24 December 2026)

The last of the four, and **the likeliest to upset the sticks**: Moorooka's packed normals (#1194) were in the lot that came out on 14 December when the stick dropped. Nobody knows which one did it. So by itself, on Ash's iPhone.

- **`apply_pack`** in `tools/lidar/model_lidar.py` (model `?v=39`): each corner of the buildings and of what the app adds was 36 bytes. Which way it faces is 4 now, not 12, and its colour 8, not 12. Where it is isn't touched. 24 in all.
- Shapes on the graphics chip: 188 MB to 146 at Medium, 227 to 182 at High. Done once, as each piece is made (0.16 s of a 50 s opening in the slow test browser), never in the middle of a game. The same shaders.
- Not packed: the ground and the streets (long smooth slopes, where it might show), and shapes under 300 corners.

Test: `tools/test-inverloch-pack.mjs`.

## Inverloch: lighter trim on the parked cars (25 December 2026)

Ash, of the same list: 3, "Simplify the trim on close-up cars". `apply_trim` in `tools/lidar/model_lidar.py` (model `?v=48`): each row of seats is one bench with a back and headrests, the box of dials is gone, and so is the half of each tyre's
tread that's up inside the wheel arch. 304 triangles to 178 for a sedan. Body, glass, wheels, lights and window frames are the same, and so is the size you bump into. A car you drive, or in traffic, is whole. In the shops at Medium: 94,000
triangles of trim a frame before, 58,000 now. Test: `tools/test-inverloch-car-trim.mjs`.

## Inverloch: small things throw no shadow (25 December 2026)

Ash asked what's heavy in Inverloch, then "Do 1 3 4", 1 being "Stop small hand-built bits casting shadows". What the app adds was 228,000 of the 371,000 triangles drawn a second time for shadows.

- **`apply_cast`** in `tools/lidar/model_lidar.py` (model `?v=47`): in each block, a run of joined up triangles under 70 cm across, a bar under about 10 cm wide (a flat strip under 20) and whatever lies within 40 cm of the bare ground
  (paving, paths, kerbs) go to the end, once, as it's made. The sun's pass stops short of them (`drawRange`, in `onBeforeShadow`). A point of the shadows' picture is 10.7 cm at Medium, so they left specks at most.
- No more pieces to draw, no more memory, no new shader, and nothing happens mid-game. The things themselves look the same.
- **Left alone:** anything with an `onMesh`, and *Ultra with high quality shadows* (`anFineShadow`).

| Medium, phone size, average of 9 views in the shops | before | now |
|---|---|---|
| triangles drawn for shadows | 371,000 | 274,000 |
| of them, what the app adds | 228,000 | 130,000 |

Gone if you look for it: the faint shadow of a picket fence, and of a string of lights. Test: `tools/test-inverloch-cast.mjs`.

## Inverloch: the wheelie bins (24 December 2026)

Ash: "Check the bin colours are correct for Inverloch", "Also bins are inside the concrete in places". Bass Coast Shire has three: dark green with a red lid (landfill), a yellow lid (recycling) and a green lid (food and
garden, every week); it has no purple glass bin and in March 2026 asked the state not to make it have one (basscoast.vic.gov.au). The green one was missing. Of the 91 lots of bins, 30 stood on the edge of the street and
33 were 10 to 44 cm down in what's been laid since. `apply_bins` in `tools/lidar/model_lidar.py` (model `?v=41`) brings them back off it, and the app stands them, and the letterboxes, on top once the paving is down.

## Inverloch: the fire truck, to drive (24 December 2026)

Ash: "Make able to drive fire truck". The brigade's pumper was drawn into the fire station (`inverloch-abeckett-top.mjs`); now it's a ride (`TOWN_RIDES`, `fire: true`, drawn by `townPumperParts`), parked in the
same open bay. It's `van: true` too, so whatever isn't said for the fire truck goes as it does for the wildlife van. Code 1 and Lights are the SES truck's (`sesSet`). No call-outs. The station's floor goes in after
the rides, so `T.car.settleFire` sets it down once it has. Coming out, the view stays under the station's roof until the truck's clear.

## Inverloch: no shadows on the plain houses (24 December 2026)

Ash, with a picture of a bare wall with a ragged dark band under its eaves: "From low res buildings remove shadows. Dont do it for nicely styled ones".

- **The model's own** houses, sheds and cabins (`apply_plain` in `tools/lidar/model_lidar.py`, model `?v=40`) go in pieces that take no shadow. The mapped buildings within 420 m of the town centre and the
  ones drawn by hand are in pieces of their own and keep theirs.
- **What the app adds:** `bare` in `join-parts.mjs` tells a bare house by its walls (few triangles, big flat pieces) and marks it `noShade`. About 310 of 370. Give a part `styled: true` to keep its shadows whatever its shape.
- They still throw shadows on the ground and on each other's gardens.

## Moorooka: no shadows on the plain houses (24 December 2026)

Ash: "Remove shadows from low res buildings in moorooka", as he'd asked for Inverloch that morning (above). On a flat wall all a shadow showed was the building's own eaves and window hoods, as a ragged dark band:
the eave is 40 cm and a point of the shadows' picture is 9 to 11, so it was there on High as well as Medium.

- **No shadow falls on** the walls, windows, doors, roofs and hoods of the 8,800 houses, sheds and shops the model draws from the survey. They still throw theirs on the ground and on fences.
- **These keep theirs:** what's drawn by hand (Beaudesert Road's shops, the chemist's row, the vet, Moorooka Square, number 6 and its neighbours), which isn't in those pieces; and any wall with an awning or a verandah
  built out over it, so the shop under it is still in the shade. `anShadeWall` in `app.html` says which walls: 27 of them, on 21 buildings. A new shopfront of one of those kinds in `MOO_FRONTS` is picked up by itself.
- **What lies on the ground keeps its shade too:** front steps, a hillside house's stairs, landing and concrete, and the servos' canopies with the concrete under them. Without it they glowed white in the house's own shade.
- **How** (`tools/moorooka/plain_shade.py`, patched into `moorooka-model.js`, `?v=110`): each corner already carried a number for the light in a window at night. A marked corner has 2 taken off it, and the shader leaves the
  sun's shadow out there. Inverloch's plain houses are in pieces of their own that take no shadow; here that would have been more pieces to draw, and the steps and stairs would have gone with them.
- **What it costs:** nothing. At phone size on Medium it's 137 pieces a frame (72 for shadows), 740,000 triangles and the same memory, before and after, and a wall is less work for each dot, as it doesn't look the
  shadow up. No listeners, and nothing happens mid-game.
- **To mark something else the model builds** (or not), set the shape builder's `ns` to 1 (or 0) while it's made. Test: `tools/test-inverloch-moorooka-plain-shade.mjs`.

## Inverloch: 2 to 8 A'Beckett Street, the bakery's sign, FoodWorks and its car park (23 December 2026)

From Ash's pictures of the real shops (looked at, not traced; plain lettering, no logos).

- **Signs that hang level.** A part made with `flat: true` in `townModelExtras` keeps its heights off the sea, not off the ground (`onGround: false`). The bakery's sign was levelled with
  `groundAt`, but at Ultra the ground is drawn up to 10 cm away from that, so it still leaned. In the shop rows `level: true` puts everything over the glass at the height of the footpath
  half way along the shop, and `level: "a name"` puts every shop with that name at one height. `oneSign` leaves off the second one up on the wall.
- **The row:** no shop to let. `inlet` is Inlet Fish & Chips' own front (`inlet()`), `brick` the black parapet and curled verandah of the next two (`PARADE`), with a piece between runs at each corner.
  The signs' own art is `ART`, in the picture the rows already share (144 rows taller: about 1.5 MB).
- **FoodWorks:** done again on 25 December 2026, from photos: see the last section.
- **The car park:** the aisles stand 0.18 m over the bays, and their edge showed as a black line. The tar slopes up to them over 1.3 m, found from `roadSurfaceAt`, and starts 0.3 m in from the edge.
- **One footpath** on Reilly Street by the car park, where the town centre's and the model's own overlapped (`invCentreFootpaths`).
- **Parked cars** (`apply_park_flat` in `tools/lidar/model_lidar.py`, model `?v=25`): 1,068 of 1,814 stood with a wheel or two off the edge of the asphalt, 0.3 m lower. Each is drawn as far over as it
  needs, 0.3 m for nearly all. Its place in the list, which edits and other players know it by, hasn't changed.

## Moorooka Square's corner: on the ground, and solid (23 December 2026)

Ash, with a picture from Durack Street: "Fix up this area and add collision".

- **What was wrong:** the clinics stand over an undercroft, and the survey's 5 m grid carried its hole out under the planters and the footpath, 2 m deep at
  the planters and 40 cm at the kerb. So the pavement, a slab of the model's own, hung in the air with no end to it, and you walked through it, not on it.
- **`tools/moorooka/square_corner.py`** raises `height.png` there to the road's level (46 spots) and patches the model (`?v=105`): the pavement goes round the
  corner in one piece with a kerb, and slopes down to Durack Street's footpath. The signals moved off the sign's letters. Run both again after a rebuild.
- **`mooSquare`** (`app.html`) has the same measurements: what's solid (the clinics' wing isn't in the survey's outline of the centre, so it wasn't) and what
  you stand on, the steps and the landing by the doors included.
- People walking about, in every town, stand on whatever's laid there (`T.footY`), not on the ground under it.

## Moorooka Square's Durack Street side (24 December 2026)

Ash, with a picture from beside the vet's sign of a long blank wall over a white awning: "add more detail, this is near the vet sign. Then retake the loading screen img", and "nandos is not there, ignore
photos more than 1 yr old". (Nando's was never in the model. It isn't in it now.)

- **What it's from:** the letting agent's pictures of the building, two of them from a drone (First Asset Management's lease listing). The files are dated 28 September 2026, and they show the Moorooka
  Medical Hub's sign, up since June 2026. They're looked at and measured, not copied, and aren't in the repo. No Street View and no older aerial photo.
- **How it was measured:** where each drone picture was taken from was solved from places the model already has right (road markings, the big building's corners), then checked by drawing the model from
  there and laying the picture over it. The big building and the road lines up to about a metre. The brick pylon and the front stay where they were, though the pictures put them 5 m or more further back.
- **`tools/moorooka/square_durack.py`** does it, in three goes. `model` (`?v=107`): the clinics' wing to its full 35 m, its windows, bronze band and signs, on columns over the yard, with its screen of
  battens, the outside stair and its bed, the plant pen on the roof; the big wall's panels, brown ribbed band and roof rail; the green pick-up corner, its awning and the sign over the car park; the white
  railing. `ground`: grass from the railing to the footpath, and five bays' lines moved in under the wing. `things`: four parked cars that stood in the way, and seven trees. Run all three again after a
  rebuild, after `square_corner.py`.
- **`mooSquare`** (`app.html`) has what's solid. You can walk or drive in under the wing from the west end; the yard is shut off from Durack Street by the railing, as it really is.
- **A guess:** the first window by the corner and the wall under it (the real wing starts further back), what's behind the gums, the stair's lower flight, and the two sides you can't see in the pictures.
- **Left out:** the shop's own logo (plain words instead), the yellow hatching in the pick-up bays, and the work platform and tank that were there on the day. The footpath stays by the kerb, where Ash
  painted it; the real one is by the railing with the grass outside it.
- **On a phone** Medium plants fewer trees, so some of the seven may not show.

## Inverloch's boat ramp, right across (23 December 2026)

Ash: "Wider and fix broken concrete. Invy boat ramp. Also move the rocks to the left of here off the footpath", then "Fix broken concrete, boat ramp a tiny bit wider to the right".

- The ramp (`RAMP` in `inverloch-streets.mjs`) runs from under the jetty's side to under the timber pier's: 9.2 m, where it was 7.6 with a strip of grass by the jetty.
- The broken concrete was the path on to the jetty. It was a flat block whose top was level while the ground under it isn't, so grass came through, more at Ultra, where the ground is drawn finer.
  It's laid with the ramp now, in small pieces that follow the ground as it's drawn.
- The rocks' dark wall stands clear of the foreshore footpath (`ROCKS`).

## The Dino fight: bringing back a ghost (23 December 2026)

Ash, 23 December 2026: "If someone died in the Dino fight I want to be able to res them by standing near their ghost for 5 secs", then "While being
ressed lock the ghost movement". In every town with the T-rex.

- **How:** anyone living, in the fight or not, stands within 3 m of the ghost for 5 seconds, or stops with the middle of their car within 5.5 m. A blue
  ring round each ghost says how near, and fills as the seconds go. The row under the bars counts for both of you, and says how far the nearest ghost is.
- **Who counts:** the ghost's own page (`townRevive`, looked at each frame by `resTick`), from where it sees everyone. The friend's page counts the same
  way, only to show it. Once it's begun they have 1.2 m more to move about in, and half a second out of sight doesn't lose it.
- **Standing still:** `F.pin`. The walk ignores the stick, the keys, a tap to walk and Jump while it's on. The sticks' own listeners aren't touched, so
  a thumb held through it walks you off at the end. You can still look round.
- **Back:** 50 health, three seconds nothing can hurt you, and 20 seconds to get to a car.
- **On foot in the T-rex's part:** you used to be out of the fight the moment you got out of your car, so the last one in couldn't have got out to help.
  You're still in it now within 40 m of a ghost, and for 20 seconds after (`footTil`; the host keeps one for each friend).
- **A friend on your turret** when you're wrecked is still in it, so a driver and a turret on their own can carry on. It used to end there.
- **Messages:** the ghost tells the host with the same `join` as before, and everyone with `back`. `join` and `out` carry a number now (`lifeNo`), and the
  host takes the later one: each message comes twice, and the slower copy of "out" could land after "back".

Tests: `tools/test-inverloch-revive.mjs` (the count). The rest was tried in a browser with made-up friends, as the other players' connection is blocked there.

## Inverloch: one lawn round the Environment Centre and the Bayview roundabout (23 December 2026)

Ash, with a picture from above: "Fix grass around here. Invy env centre". And of the roundabout, the same day: "I don't like the gravel look, use grass or road as appropriate".

- **What it was:** that ground was left to the ground picture, and the shader only draws lawn over it where the picture is green. So there was a square of drawn lawn over
  the Glade, the picture's olive and brown round it, a dark smudge by the Centre's wall and pale fuzz by the bus stop and on the roundabout's corners.
- **Now** (`tools/ground/inverloch/reserve_lawn.py`, five and a half hectares in nine of the ground's blocks): lawn from Ramsey Boulevard and the Esplanade to the shared path and the
  track, the yard over the road, the garden behind the shops, and 80 m round the roundabout. The lawn stops along the middle of streets and paths, which are laid over the
  ground, so its edge doesn't show. The foreshore past them stays as the picture has it, as Ash asked on 10 December.
- **The corner with the canopy** is concrete up to the footpath, with a straight edge.
- **2 Hopetoun Street's** own picture of a lawn, laid over the ground there, came out (`invHopetounStreet2Lawn`): it no longer matched.
- **Four parked cars** stood on footpaths, of 1,814 tried. They're in `INV_CAR_TIDY`.
- From more than 200 m the ground picture takes over, as everywhere, so high up the old colours still show.

Running the tool again changes nothing. To lay more, add an outline to `LAWNS`.

## A few more cars driving about (23 December 2026)

Ash, 23 December 2026: "Add a little more traffic and moving cars in the models as long as it won't cause much memory use". Every town (`townTraffic`).

- **They come back.** A car more than 450 m from you stops where it is, to save work, and nothing ever fetched it: standing still for ten minutes in
  Inverloch left 0.1 of its 7 cars near you on average, and 2.7 of 10 in Moorooka. Now after 8 s it's put on a street nearer you, where you can't see it turn up.
- **Two more** (`MORE`): 9 in Inverloch and Logan, 9 in Moorooka on a phone (11 on a computer) and its bus.
- **What it costs:** measured with three more, before settling on two: 0 to 0.8 MB, 8 to 10 draws for each car you can see (shadows included), and about
  0.1 ms a frame.
- **The sticks:** two or three more cars on 21 November 2026 were followed by "Joystick bug is back". So these are made one at a time, from 10 s in, and
  never while a thumb's on a stick. It went out by itself. If the stick drops, take this out before anything older.

Checked by stepping eight minutes of it in each town, with ten cars: 7 near you in Inverloch and Logan, 10 in Moorooka, none sitting still for more than
14% of the time, and one pair within 2 m of each other for a second.

## Inverloch: smooth street corners, and ramps that follow their path (23 December 2026)

Ash, with a picture of Cashin Street's corner with Toorak Road: "Looks blocky".

- **Kerbs** go round a corner in 14 pieces to a quarter turn, where it was 8 (`ROUND` in `tools/inverloch/kerbs.py`): 771 corners, and 3,400 more points in all.
- **A footpath's ramp** (244 of them) runs the way the path does and ends square across it. The plan now carries each path's direction with its ramp. It was drawn square to the
  kerb, so on a curve it stuck out either side of the path like a diamond.
- **Its colour** is the path's: 196, 190, 176 for both, seen from above at midday. It was a creamier shade.

Checked from above on six corners round town, and with the flicker check within 35 m of that one.

## The edit menu: put in and take out the normal things (23 December 2026)

Ash, 23 December 2026: "Also make sure I can add and remove all normal things. I want to be able to draw a road without lines". The road went in that morning; this is the rest.

- **Things**, in Light's place, in every town: a street light, a bench, a bin, a picnic table, a fence, a hedge, a power pole, a give way sign, a stop sign and a bollard
  (`town3d/edit-things.mjs`). They face you. A fence or a hedge tapped by the end of the last one, or on it, joins on (`snapRow`). Each is one draw and under 400 triangles.
  No bushes or flowers: the possum plants those (Ash, 20 November).
- **Remove and Move** in Inverloch reach its own trees, parked cars, street lights and power poles (with the lines to them), where before they found nothing. The model has no picking of
  its own there, so `pickMore` looks along each one's middle on the screen. In Logan they work on what's been put in or drawn.
- **Something drawn that's already saved for everyone** can be taken out (`noPaint`, by where its line starts). You could only take out your own.
- **What's been put in** is hit wherever on it you tap, not only at its foot. Undo brings back something of yours that you took out; it used to take back the thing before it.
- **Saved as** `addThing` (`[x, z, heading, number]`), `poles` and `noPaint`, with the rest of the edits. The numbers are in everyone's saved edits: never change them, add at the end.
- **The sticks:** the file's fetched when the pencil's opened, or when a town has an edit that needs it, and what it brings goes in once no thumb is on a stick.

Not yet: Inverloch's houses, shops, shop furniture, benches, bins and fences that came with the model, and the people walking.

Tests: `tools/test-inverloch-edit-things.mjs`.

## Inverloch: nothing built twice, and the rest of the flickering houses (23 December 2026)

Ash: "Another doub render. Scan plz for more" and "Fix overlapping objects and scan for other occurrences".

- **50 to 54 Lohr Avenue was in the app twice**, function and call, since the 106 drafts went in, so all of it was drawn twice. One's gone.
  `tools/test-inverloch-built-once.mjs` fails if a function or a building's call is ever in there twice (a clash kept "both sides" can do it).
- **2 Evergreen Avenue** had an older house and its shed (packed houses 309 and 310) half inside it. They're cleared.
- **`tools/flicker/doubles.js`** finds whole things standing in the same spot, which `check.js` can't, as it only looks for surfaces on the same plane. It puts everything 2 m or more up on
  a 0.5 m map by which function made it. After these two, all it finds is two gum trees touching on Evergreen Avenue.
- **`tools/flicker/check.js`** ran over the whole town. It no longer looks from inside a building you can't go into, where what's stood on a wall outside always looks like a fight, and
  `FLICKER_AT` looks at a list of places in one go. Fixed: fence posts in the same plane as their fence (8 lots of houses), a flight's top step level with its deck (5), eaves boards
  in the same plane as the gable or wall behind (Lohr 33 to 37, Cuttriss 15 to 17 and 36 and the villas, Lindsey 8, Honeyeater 8, Tamara 95, Hobson 5, Ceres 2), a shared fence side at
  Albatross 5 and 7, a mullion in its glass at Toorak 71 to 77, the mortar line on the Williams Street shop, a door frame at Couta 11, a gable at Dalmont 9, bays and a balcony with no underside at Bayview 43, the
  Environment Centre's deck, and the heritage sheds' boxes, which had no undersides.
- Left: a few pixels each on things built into the model file itself (a shed's door hood, a ferry's stripe, two shop windows), inside the rescue boat, and sticks touching in the driftwood teepees.

## Racing with friends works again (23 December 2026)

Ash, asked if he wanted it fixed: "yes". From 11 December (#1098) a race started for whoever pressed Start and no one else. `P.raceSend` in `townPeers` sat after a `//` on its
line, so it was part of the comment. It has its own line now, and `tools/test-inverloch-race-words.mjs` runs it.

- **As asked for in November,** Start puts everyone in the town on the grid, wherever they are. Anyone in the middle of a T-rex fight is left there (`rexInfo().live`): being
  taken out of it ended the fight for everyone in it.
- **Power-ups landed twice.** Every message comes twice, once by each message broker. The EMP, the joke, the magnet and picking who to aim at came in with #1098, so they'd never
  reached another player. The second copy is let go now (`twice`), and an old word of where someone is doesn't take them back a leg.
- **The invite link** waits for the start card. It used to sit you in a car at the line, then the card's Start took you off to Free view. If the race has begun
  behind the card, Start leaves you in it.
- **In the iPhone app** a race sends no typed name and shows none (`myName`, `theirName`), as its privacy page says.

Tried with two made-up players and two pretend message brokers, every message doubled: a whole race and a second one in Inverloch and Logan, and the car part in Moorooka, on
the website; and in Inverloch at phone size with either player in the app. Setting up a race changes nothing on the page under a held thumb. Not tried on an iPhone.

## The iPhone app: no pinning notes, and no typed names (23 December 2026)

Ash, asked if note pinning should come out of the iPhone app so its privacy page is right: "yes". The website is as it was. All behind `window.EXPLORE_APP`.

- **Inverloch's noticeboard** in the app is to read, and to report a note. No form, and no "Pin the first note" on an empty board (`townBoard`).
- **Names.** The page says the app never sends the name you typed. The T-rex fight sent it a few times a second, and showed the names others typed. `nameless` in `townPeers`
  takes them out both ways; a race's were done with the race (above). `tools/test-inverloch-app-names.mjs`.
- **The skate park, the hall and the Australian Military Heritage Walk** (Ash, 23 December 2026: "Do the skate park", then "also add the war mural of 2nd ww near the skate park, use the photos rod sent"). `inverloch-skate-park.mjs`, from Rod's 18 photos of 18 December 2026, kept out of this repository.
  - *Evidence.* 13 photos of the skate park, each with where he stood, which way he faced and his lens. All the cameras and 211 points were solved together (median error 2.1 pixels of 1400), scaled by the hall's painted brick courses. Five more of the hall's west wall give the walk's panels and the hall's true depth.
  - *What they show.* The hall is 38.5 by 21.4 m; [OpenStreetMap's outline](https://www.openstreetmap.org/#map=19/-38.63302/145.72790) (ODbL) runs on over the toilet block, 8 m further east, so `INV_TOWN`'s outline of it is cut back and the toilets stand in the gap. Every ramp, bank, ledge, rail and fence is at its measured place and height, and you can walk and drive over them (`T.pads`, `RAMPS`, `FLOOR`).
  - *The ground.* The survey has the site level and the path behind it 1.2 m up, as the photos do, but a height every 10 m (20 m on Medium and Low) made that one long slope. `tools/ground/inverloch/skate_park_level.py` adds a finer, level piece to the built model, in the page's code and in the worker's: **run it again after a rebuild**. It also leaves out the model's own pale ramps when this file loads (`anOwnSkatePark`).
  - *Paintings and panels.* The murals are local artists' work and the walk's panels are photographs, so both are simple drawings of our own in the same places, sizes and main colours. The walk's headings, its banner, its plaque and the board that credits the 2015 TRAX project have the real words; no crests or logos.
  - *Round the corner and along the front* (25 December 2026, Rod's list: "Rec Reserve - ... Skate Park"). Eleven of those photos, solved again for where he stood (median 2.2 px, most of it within 5 cm). **The way out past the toilets was wrong:** it was shut, and 74 cm too
    high. The awning, bay and path to Reilly Street are level with the park, then fall to the street (`AWNING`, `SIDE`, `WAY`, `wayOut`), and you can walk it. The block wall has its ledge, blue kerb and square-post mesh fence (`BLOCK`, `TOPS`), and a timber edge holds the
    garden up west of the slab, with grass below it (`SLEEPERS`). `inverloch-skate-corner.mjs`, one of the places in `inverloch-rods-list.mjs`, draws the rest: the toilets' wall with its doors, gates and signs, the seat, the steel fence and the bushes
    behind it, the rules, the mesh behind the letters, the tussocks, brick edge, bin and concrete out to the footpath.
  - *The big letters* stand on the street side of the fence, 1.5 cm in front of its posts, so a post only shows between two of them (Ash, 25 December 2026: "Fix fence blocking skate park sign": they had been 22 cm further in, behind the posts). They're drawn by `app.html` for the weather view as well. In the town they stand on the park's own wall (`T.skateBase`), and what the weather view has round them (its wall, bed, bin and fence) is marked `weatherOnly` and left out.
  - *The kindergarten* next door was part of the hall's two-storey outline. It's a one-storey wing of its own in `INV_TOWN` now, as the photos show it.
  - *Estimates.* The big graffiti piece's edges, what's south of the hall, the shelter's roof and the planting. On the front: the shape of the bushes, and the garden's edge to about 30 cm. (How the playground's fence goes on past these photos was a guess too, and so were a low wall and a shed behind the bay. Photos from inside the playground, 26 December 2026, showed otherwise: `inverloch-hub.mjs` has it now.) The rules are in fewer words of our own,
    there's no council badge on the signs or the bin, the concrete runs 2 m further out to meet the town's footpath, and the mesh behind the letters is finer than life so they can be read. None of the graffiti on the walls is there.
- **Links to a spot** (Ash, 23 December 2026: "Create a link to load at specific location /view? https://inverloch.prime3d.au/lions-den. Add the common places"). `?at=x,z,yaw,pitch` on a town's Explore page puts you there on foot in model metres; a fifth number, metres up, opens Free view there instead (`townAtLink`). It's used once and taken off the address. Join a friend > Link to this spot makes one for where you are (`townSpotNow`), through the small page `/<town>/view/`. Inverloch's common places have short addresses at the top of the site (`/lions-den/`, `/skate-park/` and so on), made by `build.py` from `local/inv/places.json`, each with its own link picture, `local/inv/places/<slug>.jpg`: 1200 x 630, taken in Explore from that spot. To add one, add its line and its picture. After changing how a place looks, take its picture again.
- **Invite links** made in the app were `capacitor://localhost/...`, which open for no one. They go to https://prime3d.au/ now (`townShareUrl`), and Inverloch's to https://inverloch.prime3d.au/ since 27 December 2026.
- **The privacy page** (`app-ios/pages/privacy/`) also says now: an invite link has your name in it, a note goes out after the app closes by itself, and what you type in
  the GPS goes to OpenStreetMap's search. It no longer says other players' devices can see your internet address: everything goes through the relays.

## Inverloch's golden plane is hidden until it's unlocked (23 December 2026)

Ash: "Hide the golden plane until someone unlocks it. For me if I jump to it in admin, spawn it. Inverloch only".

- **Unlocking it** is the golden possum mission by Norman Road (Claude's choice: Ash didn't say how, and it's the one Inverloch mission that already ends in gold). It's kept on
  the device (`goldPlane` in `an3d-perks`), so it's there every visit after. Each player unlocks their own, as each player's stands somewhere different.
- **Until then** `P.locked` is set: it isn't drawn, can't be walked up to or tapped. Its place is still picked, so nothing else lands on it.
- **Once unlocked**, GPS has "The golden plane" near the top of its list, which shows the way there. Nothing opens by itself, as you may be on the sticks.
- **Ash's jump** (Settings, Admin, or Ctrl+F9) brings it out for that visit only (`C.goldOut`), so he can still see it hidden next time.
- **The golden helicopter too**, that night (Ash: "hide the golden helicopter similar rules to the golden plane"): Inverloch only, the same mission brings out both, and Ash's jump brings out
  just the one he jumps to. Anyone who had the plane already has them both.
- Moorooka's and Logan's are as they were.

## Inverloch: the wooden stairs by the Glade (23 December 2026)

Ash, with a picture of two concrete paths side by side below the rainbow playground: "Fix this in Inverloch. There are wooden stairs here", "That's near the glade".

- The map has both: the stairs, and a path that slopes down beside them. Ash, the same evening: "Stairs are nice just remove the incorrect path next to it", so that one is out of
  `town.json`, and it's grass. The model drew both as concrete, and `townGlade` laid thin brown
  lines across the stairs that sank in and out of it. The model's path is lifted out from under the stairs (`INV_STAIRS_CLEAR`) and the lines are gone.
- `invGladeStairs` builds them along the map's own line: boards level with the shared path across the flat, then a 14 cm step each time the bank has fallen far enough for the boards to
  clear it, and handrails from the first step to the last. You walk on the boards (`T.pads`), and the rails stop you.
- **A guess:** the number of steps, the rails and the boards' colour. The model's ground there is smooth, about 1.2 m of fall. A photo would settle them.

## Each town's page carries only its own town's code (23 December 2026)

Ash's list of ideas, 23 December 2026, number 2: "Open Inverloch on its own". `/<town>/explore/` was the whole of `app.html`: 2.5 MB sent, with every
house, shop and sign of all three towns, so somebody opening Moorooka on a phone read Inverloch's 370 buildings first.

`tools/pages/own_town.py` makes each page from `app.html` as `build.py` runs. It takes out the comment-only lines, and every top-level function or
const that only the other towns' code mentions. "The other towns' code" is a statement in `townModelOn` (which sets a town up) that starts with
that town's own test: `if (inv ...)` for Inverloch, `if (cfg.place === "moo" ...)`, `if (cfg.place === "logan" ...)`. If the same thing is mentioned
anywhere else, it stays, so the page can be heavier than it needs to be, but never short of something. What's sent: Inverloch 2.04 MB, Moorooka 1.24, Logan 1.09.
`python3 tools/pages/own_town.py app.html` lists what each page leaves out.

- **To add a building, nothing changes**: write `invMyHouse` and call it with `if (inv && m.addParts) invMyHouse(T, m, BS.B.THREE);` as before.
- **`PAGE_TOWN`** is the page's own town (`null` in `app.html`, the news and the beta). A page with its own town opens it whatever else is asked for, and
  going to another town from there loads that town's page.
- **three.js** is asked for from the page's head, while the page is still coming in, rather than once the app's script runs.
- The home page, the old `/<town>/#explore` pages, the beta and the T-rex page still carry everything.
- Checked by `tools/test-town-pages.mjs`, and `own_town` runs each page through node as it's made: a page that doesn't parse stops the build.

This changes how Explore loads, so it went live by itself. If the stick drops on Ash's iPhone, turn it off in `build.py` (use `lbody` in place of
`own_town(...)`) to see whether it's this.

## Inverloch: the Glade's lawn without the made-up paths (23 December 2026)

Ash, with a picture from the top of the Esplanade steps: "fix the footpaths at the glade, most of these don't exist".

- **Gone, from the Glade's own model:** the path along the lawn, the one from the foot of the steps to the Soundshell, the links to both shelters and the gravel one to the foreshore,
  with the Foreshore signpost where it turned off. They came with the Soundshell's handoff and aren't on any map.
- **Gone, from `town.json`:** the long track across the lawn behind the Soundshell and out to the beach. OpenStreetMap has it as a plain path with no surface.
  (Its first part, from the wooden stairs to the side of the Soundshell, is real and came back the same day: see "the Glade's one path", below.)
- **Still there:** the shared path along the top and its link to Ramsey Boulevard, the way to the steps and the steps, the wooden stairs and the path from them to the beach, and the one
  along the back of the beach. Which of those is really there wasn't checked on the ground: ask Ash. (Rod's photos of 26 December 2026 show the two through the bush and the one along the back of the beach: "The Glade's bush", below.)
- Market day kept the same ways clear of stalls until later that day ("Market day's stalls where they really are", below).

## Inverloch: the Market Day button is on the steps' side of its sign (23 December 2026)

Ash, with a picture: "fix this, button should be on other side of the sign. make sure the button is orit correctly. right now it's incorrect but on the other side that would be correct".

- The stand had been turned round on 14 December ("Spin btn 180 but not stand") and stood behind the sign, its top sloping away from you. It keeps that turn and stands on the
  steps' side now (`LZ` in `invGladeMarketButton`, 0 rather than -1.24), so its top slopes down towards you as you read the sign over it. The paved pad goes with it.

## Inverloch: Market day's stalls where they really are, and the button's slab (23 December 2026)

Ash, with a picture of the lawn coming up through the button's slab: "fix concrete on market day". Then: "look through my whatsapp, try to position the stalls more accurately for market day".

- **The stalls** are on the Lions' own 65 sites now, from the stall finder's peg measurements and GPS survey, 56 of them up (it was 32 at most). How, what it was checked against and which nine
  are left out and why: `town3d/glade-soundshell.md`, "Market day". `node tools/inverloch/market_sites.mjs <market.json>` puts a new survey in.
- **The slab** is level and the lawn climbs 49 cm across where it was. It sits on the highest ground under it now, its sides go down past the lowest, and it's 1.4 m further out from the
  bank, where that's a 27 cm step at the low side. You stand on it (`T.pads`).

## Inverloch: the Glade as the Lions' drone photo has it (23 December 2026)

Ash, of the nine market sites that had something of the model's in them: "Move things around accordingly".

- **Moved:** the bank, the Esplanade steps, the wooden stairs, the shared path's junction, both picnic shelters, the bins, two trees and the Market Day button. All 65 stalls go up.
  Where each came from and what's still a guess: `town3d/glade-soundshell.md`, "Market day".
- **The bank was out by about 8 m.** The contours it's shaped from fit the photo exactly once moved, so they were most likely lined up with the model's own coarse ground
  (Geoscience Australia's, 10 m between heights), which is out by about as much here against the photo, the GPS survey and OpenStreetMap. **Not looked at:** whether that ground is out
  all over town.
- `tools/ground/inverloch/reserve_lawn.py` has the lawn's edge on the new path, and leaves the yacht club's sand alone.
- `tools/test-inverloch-market-sites.mjs` checks every site has its stall, and that the copies of these places in `app.html` and `town.json` agree.

## Inverloch: Rescue 31 tied up along the jetty's landing (23 December 2026)

Ash, with a picture he'd made in the game: "park the boat like this". The SES boat's home (`TOWN_SES_HOME`) is along the low landing at the end of the boat ramp jetty, on its sea side:
outboards by the bottom of the steps, nose to the landing's far end, a quarter of a metre off the piles. It was beside the end of the jetty, nose out. Jump to, GPS and the way back after a
water rescue all follow it.

## Inverloch: no stray lines on the road (23 December 2026)

Ash, with a picture of Ramsey Boulevard across from the fish and chip shop: "fix random white lines". Three things made them:

- **A thin line right across the road.** The model lays a street in pieces, and where two meet, one can stand 2 cm higher. From the lower side you see in under its edge, at the ground
  28 cm below: white where the ground picture had concrete there, green where it had grass. `tools/ground/inverloch/under_streets.py` paints asphalt under the streets in the ground pictures,
  from 80 cm in from each edge (70,000 m2 wasn't already), so there's nothing to see down there. No more to draw. **Run it again after a change to the streets** or anything that
  paints the ground pictures, then `kerbs.py`.
- **A forked line in a parking bay.** The ticks between the bays along the Environment Centre (`invBunurongCarPark`) ran off the road's edge: that end dropped to the ground and pulled
  part of the tick under the road. They stop at the kerb's concrete channel.
- **Centre lines on the grass** at the point of four islands at the Bayview Avenue roundabout (found by looking through the town's paint for more pieces that drop off a road). They stop
  where the asphalt parts (`road-lines.mjs`).

## Inverloch: for sale signs, and pink pins on what's for sale (23 December 2026)

Ash: "Property lisitings. Add in the properties for sale with a for sale sign out the front of them. Clicking on it when close should offer to go to the listing on the persons chrome", then
"also add to layers, an ability to turn on the ability to see pink markers for sales from top down view".

- **The list** is `tools/inverloch/sales.csv` (address, price, link), 108 of them, read on 23 December from Ray White Inverloch's and Barry Plant's own pages and Homely, with the four Ash sent. Only
  what's on the listing's face: no photos, wording, phone numbers or agents' names. Homely keeps old listings, so its ones older than the oldest an agency still lists itself (its number
  12667204) are left out, and so is anything under offer.
- **Ash's four** had their links and map points one row out: 19 Anser Place's link was on 136 Surf Parade, and two went to houses in Wonthaggi and Kilcunda. So a sign is never placed from a listing's own point.
- **Where each stands** is worked out by `tools/inverloch/sales.py`: Esri's address search for the house, and its block from Vicmap Property (State of Victoria, CC BY 4.0), both kept in
  `sales-places.json`. The sign goes on that block, in front of the middle of its own house and as far from the neighbours' as it can be, square to the street, on grass, clear of drives, trees,
  cars and buildings. (Ash, later that day: "right now its hard to know which of 2 properities are for sale". They'd been put a set way in from the kerb and moved along for a clear spot: 49 of
  the 108 were on their own block, and four on Lomandra Drive and Treadwells Road were over 100 m off.) A unit behind another house has its sign at the street. It writes
  `town3d/inverloch-sales.json` and its `?v=`. **To update it, change the csv, set `CHECKED` and run it again.** After 45 days the card says the list is getting old.
- **The number on each board** is on one 1024 x 896 drawing, with room for 130: past that, make `SHEET` taller.
- **In the agents' colours** (Ash, 25 December 2026: "With the property listings they are all pink in Inverloch atm. Use a colour that matches the agent, update the sign and the top down icon"). `sales.csv`
  says who each is listed with (read that day from each listing's page): Ray White 51, Stockdale & Leggo 29, Barry Plant 11, @realty 10, Area Specialist 4, and one each with eXp Australia, Independent Estate
  Agents and For Sale By Owner. `AGENCIES` and `LOOKS` in `inverloch-sales.mjs` give the colours, taken from their own sites and logos; the last three agencies' are black, so they share one. A new agency needs a line
  there. After changing only an agency, run `sales.py --agents`: it moves no signs. (`sales.py --check` already said some signs would move, before this.)
  Where pins overlap from high up, `pins()` keeps their tops a tenth of a pin apart so two colours never flicker. A list that doesn't say who each is with, Moorooka's, stays pink.
- **The board** (`town3d/inverloch-sales.mjs`) is our own plain one: the band in the agency's colour, no logo. They're all one part. You walk through the posts: nothing new to get a car stuck on.
- **The card** opens within 8 m, on foot, with any controls (`T.sales.tapAt`, beside a tap on another player); with Simple, a click from further off walks you up to it, as a shop does. On a computer
  it lets the mouse go, so the link can be clicked (`MENUS`).
- **In Free view too** ("Sky view" on the switch; Ash, 24 December 2026: "in inverloch if i tap a for sale sign whilst im within 15m open it up even in free view. Leave explore how it is", and later that day
  "Increase the click distance on for sale by x2. No change to on foot"). Within `FREE` (30 m, 15 at first, straight from the view to the board) a click or short tap on a board opens its card, a tap elsewhere or moving off past 36 m puts it away. It goes by how near the tap is to the board on the screen (24 px at
  least), as from above a board is only a thin line. A sign behind a building doesn't open: `T.invStatic` says where the walls are, and as the parked cars are in it too, only what's more than 1.3 m
  in from its edge counts. No new listener: it's called from the map's own `pointerup` (`gest`), once every finger is up, and never with a thumb on a stick. Explore's 8 m, and its walking you up to one, are untouched.
- **The pins** are a line in Layers (`ctx.more` in `services.mjs`, for a layer a town draws itself). They're made while you're 18 m up or more, and again when you've gone 1.35 times higher or lower.
  Their taps are listened for only with the layer on and in Free view, passively, and nothing happens under a thumb.
- **Clicks in Inverloch** were worked out for a 50 degree view when its is 60, as its model has no `fov()`: off the middle of the screen they landed about a quarter too near it. `m.fov` is set from
  the model's own camera now, which puts right click to walk, shops, and players' name tags as well.

- **Six more** (Ash, 25 December 2026: "Yes" to signs for the listings the daily Worker found that had none; `tools/listings-worker/`). 8 Capri Place, 8 Mangrove Drive, 27A Pier Road, 30 A'Beckett Street and
  44 Lomandra Drive are Stockdale & Leggo's, 48 Cashin Street is Homes & Acreage's (black, as its logo is). `sales.py --add` places only what's new in the csv, so none of the 108 moved. **No sign:** 1 Bass Highway
  (its number isn't in Vicmap's addresses, so where its 2 ha are would be a guess) and Lot 2 PS421374 Boundary Road (about 4 km past the edge of the map). 8 Capri Place and 8 Mangrove Drive are vacant land
  (`VACANT`), and 48 Cashin Street has a house the town didn't: both put right below. 30 A'Beckett Street has a paling
  fence across its front, so its sign stands against the street side of it (`STANDS`). These six were read on 25 December, and their cards say so (`LATER`).

### Their houses, in a little more detail (23 December 2026)

Ash: "try to render the houses that are for sale in a little more detail".

- `town3d/inverloch-sale-houses.mjs`, loaded by `inverloch-sales.mjs` (raise its `?v=` there). **It's our own detail, not the real house's**: no listing's photos were looked at. The card on each sign
  says the house here is only a rough model.
- The town draws its ordinary houses from `town.json`, putting each together from its own number in the list. **`plan()` works that out again**, so frames, sills and curtains land on the windows and
  the front door's on the door. `tools/test-inverloch-sale-houses.mjs` cuts the live model's own house function out of its bundle and compares every window, door, verandah, balcony, tank and
  chimney. If it fails after the model is rebuilt, the recipe has changed: bring `plan()` into line.
- **What's added:** brick or weatherboards (by the wall's colour) and tiles or iron (by the roof's), window frames, sills, curtains and blinds, a front door with a step and a small roof, gutters and
  downpipes, boards up the gables, ridge caps, an air conditioner, a meter box, some aerials, a garden bed and a letterbox. A **garage door** goes only where the ground plan has a drive running up to
  the front; it covers whole windows and never the front door.
- **Which houses:** every ordinary house on a listed block (`"houses"` in `inverloch-sales.json`, written by `sales.py` with where its drives reach and where its letterbox goes). At load each is looked for
  in the model's own list of walls, and one that isn't there (someone has modelled it by hand) is left alone: 81 of 96 are dressed. **Not done:** listings whose house is one of the town's mapped
  outlines.
- **Light:** the walls and roofs are four parts for the whole town, 256 x 256 each, their patterns as light as they are dark so a wall keeps its colour from a distance. The rest of a house
  (about 900 triangles) is made when you're within 120 m, one every 0.3 s, about 1 ms each, and let go past 160 m. Nothing's fetched, and there's nothing new to walk into.
- Walls stand 2.5 cm off the model's and roofs 3 cm, with everything else at its own depth. `tools/flicker/check.js` sees only what's there when it looks, so call `BS.town.sales.houses.make(h)` for
  the ones you want first.

### The homes for sale that weren't in the town (23 December 2026)

Ash said yes to "add houses to the 30 or so for sale blocks that don't have one ... I'd check first which ones are just land for sale". There were 35. Seven had a hand-modelled house already, ten are
land (six are listed as land; 6 Bennison Way and 24 Lomandra Drive say so on their pages; 2 and 4 Spinosa Drive were already cleared here as vacant), and 46 Treadwells Road's homestead is just past the
edge of the map. The other **17 are in `tools/inverloch/sale-homes.json`**, with where each came from (`source`) and what's a guess (`note`):

- **`aerial 2025-..`** (ten): where it stands, its size, its roof's shape and colour, read off Esri's World Imagery (Vantor, 23 February and 13 May 2025) laid over the block, and checked with the
  outline where there is one. Nothing is traced from it and no picture of it is here.
- **`outline`** (four): from Microsoft's Global ML Building Footprints (CDLA-Permissive-2.0, February 2026 release). The aerial over these is from March 2022, so it wasn't used (Ash: nothing more than two
  years old).
- **`listing`** (three): too new for either, or one of a row. The size and levels are the listing's; where it stands on its block is a guess.
- Levels, floor areas, garages and balconies are from the listings where they give them, read on 23 December. Where one doesn't say how many levels (14 Plover Way, 40 Honeyeater Circuit, 19 Tower Street,
  75 Karkalla Drive, 54 Bayview Avenue, 2/75 Wonthaggi Road, 4/1 Powlett Street), it's drawn as one. No photos were looked at, so walls, doors and windows are made up. Blocks: Vicmap Property (State of Victoria, CC BY 4.0).

`home()` puts each together as boxes by the model's own rules, and `shell()` draws what the model would have. They aren't in `town.json`: that would mean planning every kerb again. `sales.py` turns the file into
`homes` in `inverloch-sales.json`, puts their drives in `inverloch-driveways.json` (`sale`, laid just as `join` is: over the footpath, with the kerb dropped), and writes the line in `app.html` that takes
away the 14 trees and 3 made up sheds in their way. Their walls are solid (`T.invStatic`). **To add one, or put one right, change the file and run it.**

**One more, and two taken away (25 December 2026).** Ash said yes to clearing the made up houses at 8 Capri Place and 8 Mangrove Drive and putting one at 48 Cashin Street. `sales.py --homes` does it and nothing
else: no sign, home or drive that's already there moves.
- *48 Cashin Street* is in `sale-homes.json`: where it stands, its size and its roof are off the aerial of 13 May 2025; one level, a single garage and the curved drive are from its listing. Its walls, door and
  windows are made up (no photos were looked at), and just where the drive runs is a guess, as trees shade the front in the aerial.
- *The two blocks* (`VACANT`): everything the town made up on them comes out by the same line in `app.html` as the trees and sheds. 8 Mangrove Drive is bare grass in that aerial too. The only aerial of 8 Capri
  Place is from March 2022, so it wasn't used: its listing says it's a block of land. `turf()` paints grass over the made up drive, path and garden bed inside the boundary, in `inverloch-surface/`. **Run
  `sales.py --homes` again after `tools/ground/inverloch/inv_ground.py`**, which paints them back.

## Inverloch: the real tide (23 December 2026)

Ash: "make the tide follow the real inverloch tide, doesn't need to be exact. don't use too much memory. This is a high risk update. Potential joystick issue."

- `town3d/inverloch-tide.mjs` (6 KB) works out the height of the water now from where the sun and the moon are. **Nothing is fetched** and it listens for nothing. Its numbers come from
  `tools/inverloch/tide.py`, fitted to the high and low waters published for Inverloch for December 2026: on days kept back from it, typically 8 minutes and 6 cm out.
- `T.tide.frame` looks every 5 seconds and moves the water once it's 1.5 cm out: every two minutes or so at its fastest. That's the model's own `setTide` (a number and the thin edge round
  the sea), 0.25 ms. **Never with a thumb on a stick or a finger on the view**, nor in a hidden tab: it waits until you let go.
- **Its range is held in** (`LOW`, `HIGH`): at -0.72 or lower Rescue 31 is aground at its berth (`sesWet` wants 0.3 m) and would turn into the SES vehicle; at 0.7 the jetty's low landing goes
  under. The slider still goes from -0.9 to 1.3.
- **The Tide panel** says Coming in or Going out and when it turns, in Inverloch's time. Move the slider and it's your own tide until you press **Real tide**. On a computer the panel moved left in
  Free view: the zoom buttons covered its right end.
- Everyone in a game sees the same water unless they've moved their own slider. If the module can't load, the tide is as it was (0.2).
- **If a stick drops after this,** take the `followTide` lines in `app.html` out first.

## Inverloch: the netball pavilion, and the courts (23 December 2026)

Ash: "add the netall club rooms if you haven't already from rods photos", and "And netball courts". There was nothing in the town where the pavilion stands.

- `town3d/inverloch-netball.mjs`, from Rod's photos. Seven were solved together with where he stood, from the courts' painted lines (their sizes are laid down): half the points are within
  2.3 pixels of 1400. **Measured:** the pavilion (16.85 by 9.1 m, its roof rising from 3.0 to 4.2 m and hanging 3.2 m over towards the courts), every door, window, light and sign, both sheds and
  their shelters, two of the light poles (11.8 m), the bollards. **Estimated:** the windows on its west side south of the drainpipe, the colours, the vents, the two poles on the Reilly Street side,
  and how the disabled bay is painted.
- **The rest of the courts (25 December 2026, Rod's list: "Rec Reserve - Netball Courts").** It's one of the places in `inverloch-rods-list.mjs` now and built with its kit, not loaded by itself. New from the same photos: the raised step along the oval's side
  with its ramp and four seats (`TERRACE`, `RAMP`, `SEATS`), which you can walk along; the 3.6 m wire fence round the rest (`FENCE`, `K.net`: strands close by, a grey veil from further off); the gates to the skate park's path (`GATES`: one leaf stands open, and the
  opening is 30 cm wider than life so a phone held sideways fits through); the green shelter; and the pavilion's back wall and little yard.
- **The courts are level** in the photos, and the town had them falling 1.3 m to Reilly Street. `tools/ground/inverloch/skate_park_level.py` lays them, the pavilion and the paving flat at 18.35 with the skate park's ground
  (its step up from the park is measured to about 20 cm). In `inverloch-rec-netball.mjs` (Bangerz's courts) they're 3.7 m apart, not 2.55 (`COURTS`), and that file's own fence is out.
- It has its own measurements, the courts': `u` across them and `v` along them (`at`, `uv`).
- The town's light turns dark greys navy: the charcoal is a lighter, neutral grey, and the underside of the roof has a little light of its own or the grass turns it green.
- `inverloch-rec-netball.mjs` (Bangerz's courts): the real blues, and the blue stopping at the drain.
- Sponsors' signs say what they say in plain letters: no logos, phone numbers or web addresses. The photos aren't in the repo.

## Inverloch: past the RACV resort, The Caves and Eagles Nest, to Shack Bay (23 December 2026)

Ash: "make the inverloch model slight bigger, as in cover a bit more of inverloch, it should cover a bit past eagles nest, rscv, and the caves and a little bit past it". The model's west
edge ran through the RACV resort. It's 2.56 km further west and 1.04 km further south now (10.6 by 7.9 km, was 8 by 6.9).

- **The town itself didn't move.** The new ground is 256 more columns and 104 more rows of the same grid, so `town.json`, `height.png`, `ground.webp` and every spot, sign and edit keep their
  numbers. Checked at 6,000 places in the first model's area: the ground and the roads are the same height to a thousandth of a millimetre. The new part has files of its own in `wider/`:

  | File | What it is |
  | --- | --- |
  | `wider/height.png` | the new ground's heights, nothing where `height.png` goes: the model sets that in as it loads |
  | `wider/west.webp`, `west-2k.webp` (phones), `south.webp` | the new ground's colours |
  | `wider/town.json` | `join`: the 14 streets and paths cut off at the old edge, carried on. `roads`, `buildings`, `cars`, `trees`: new ones. `fine`: the cliffs' ground at 5 m, not 10 or 20 |

- **Where it's from.** Roads, tracks, paths, ponds, woods and some buildings: OpenStreetMap. Heights: Geoscience Australia's 5 m LiDAR along the coast, its SRTM for the farms inland (the LiDAR
  stops a paddock or so back from the cliffs). Paddocks, scrub, sand and rock platforms: Sentinel-2, 12 December 2026, 10 m, in the town's own colours. The rest of the buildings, 73 of them:
  Microsoft's outlines. Tree by tree, the parked cars and the sea bed are made up, as in town.
- **Built by** `tools/inverloch/wider/fetch.py` (about 60 MB, into a folder outside the repository) then `build.py`. Run `build.py` again if a street in `town.json` moves at the old edge
  (`tools/test-inverloch-wider.mjs` says so), and raise the `?v=` in `app.html`.
- **The model** takes it from `apply_wider` in `tools/lidar/model_lidar.py` (**run it again after a rebuild**): a ground grid that isn't centred, a picture for each part, the sea over all of it, the bare
  cliffs drawn in beds of rock by how steep they are, and three more places (The Caves, Eagles Nest, Shack Bay). The app joins the same lists for traffic and GPS: `invWiderTown`. The beta's
  older model doesn't ask for any of it.
- **`inverloch-coast.mjs`**: Eagles Nest (as long, wide and high as the LiDAR has it, its two spires shaped by eye from photos), the wall and four hollows at The Caves (one is OpenStreetMap's cave, the
  others are by eye), the stairs at Eagles Nest and Shack Bay, a sign at each car park (the lookout is `inverloch-lookout.mjs`'s now). You can't walk through the rock.
- **On a phone** (iPhone size, medium): about 9 MB more pictures and 3 MB more shapes on the graphics card, 17 MB more in the page. All of it loads before you start: nothing big arrives in
  the middle of a game. **Not confirmed on Ash's iPhone yet: if the stick drops, take `wider:` out of `TOWNS.inv` first** (the old edges come back, and `inverloch-coast.mjs` isn't loaded).
- **Not done:** the Layers button's heat and moisture stop at the old edge. No kerbs, hydrants or street numbers out there.

## Inverloch: Eagles Nest's 2026 lookout, the RACV resort, and the foreshore caravan park (23 December 2026)

Ash: "Polish the lookout to eagles nest, the carpark near it and the RACV club", then "Add the caravan park to Inverloch". Three modules on one small kit (`west-kit.mjs`: walls, roofs, glass, rails, bushes,
paths that lie on the ground), each a few draws, all made as the town loads and nothing after.

| Module | What it draws | Where it's from |
| --- | --- | --- |
| `inverloch-lookout.mjs` | the walkway and deck (you walk on them: `deckAt`), lawns, gravel, the round of concrete, the second lookout, the headland's scrub | the Sentinel-Times' photos of 9 September 2026 and Parks Victoria's drawing, looked at; the path is OpenStreetMap's |
| `inverloch-racv.mjs` | the main building, wings, 19 cabins, 23 villas, playground, pillow, planting | a satellite picture of 27 January 2026 for where; the resort's own photos, looked at, for how |
| `inverloch-caravan-park.mjs` | 72 vans, 19 tents, tracks, six buildings, trees, sign | OpenStreetMap for the park; a satellite picture of 23 February 2025 for where each van and building was |

- **The car parks** (Eagles Nest, RACV front, RACV east) are in `tools/inverloch/lots.py` with the rest. It knows the wider ground's cars now, to tidy them.
- **What the model had there:** its boxes for the villas are left out by `gone` (so no roof after them changes colour), houses, cabins and trees by `pins` and `clearings`. If a cabin or villa moves,
  run `python3 tools/inverloch/racv_trees.py`.
- **Not in it, or not known:** the artwork at the lookout (it's the artists' own) and the shelter due there in late October 2026 (no photo found); where the second lookout and the round of concrete are is
  worked out from one photo from the air (3 m or so). Heights at the RACV are by eye. The long building by its courts is still the model's own. In the caravan park, which building is which, what each van looks
  like and which way it points are made up; the picture is nearly two years old.
- About 106,000 triangles in all, in 11 draws. **Not confirmed on Ash's iPhone yet.** To take one out, leave its import out (`looking`, `resorting`, `camping`).
## Inverloch: inside the arcade at 10 A'Beckett Street (23 December 2026)

Ash, with a picture from the street: "try to render inside this arcade, look for photos online"; then "free choice is not there anymore" and "for 3d modelling always ignore sources more than 2
years out of date unless i ask". It was a bare passage, square to the map.

**Redrawn on 25 December 2026 from Rod's twenty photos of the inside,** taken on the 18th: solved together, so the walls, corridors, floor levels and shopfronts are measured, not estimated. The front half, the two passages to the side shops, the climb in the floor beside the
planter, the noticeboards and the courtyard's beams and tables are all from them. Still guessed: the far end of the west passage and what's behind the glass. The front doors stand open. The notes below are from the first go; where they differ, the photos won.

- **`town3d/inverloch-arcade.mjs`** is the inside: walls, floor, ceilings, two skylights, the shops' windows, The Larder's courtyard. All drawn by hand; no picture of anyone's is in it.
- **Looked at, on Google Maps:** Coastal Clippers & Cuts' two photos of the walkway, May 2026; a visitor's photo of the courtyard, January 2025; Street View at both ends, October 2025; the
  satellite view for where the skylights and the ways in are. Left out for their age: Travel Victoria's undated photo of the courtyard and one of October 2021 with FreeChoice's sign (Inverloch General Store now).
- **It runs at the building's own angle,** about 8 degrees off the map's, which is how the skylights line up with it. So the way in from the car park is 3.9 m further east than it was, and the
  one on A'Beckett Street 2.4 m further west. `INV_TOWN.b`'s two buildings stand either side of it: `WEST` and `EAST` in the module are the same corners, and the test holds them together.
- **Estimated:** every size, to 30 cm or so. **Hardly seen:** the front half, between the glass partition and A'Beckett Street, so it has its skylight and the two shops beside it, and nothing
  made up. Who has the two shops at the south end of the walkway isn't known (Gluten Free 4U is in there somewhere), so they've no names. The way through the partition and the
  front doors are wider than the real ones, so you can walk through held sideways on a phone.
- **On the street,** from Street View, October 2025: Jeminy, Bliss in Inverloch, The Larder's sign over the doors, Inverloch General Store. Vaughan's Cafe Deli and Beaches & Cream were guesses.
- **How it's drawn:** 9,500 triangles in six pieces, three pictures (5 MB on the graphics chip). The sun doesn't light it: with that, ceilings go the green of the grass. `light(u, w, h)` works out how light
  each spot is from the doors, the skylights and the ceiling lights, once, as it's made. The roof is lit as the others are, and casts a shadow, or the sun gets through onto the footpath out the front.
- **Feet:** `T.deckAt` has its floor, for you and the people walking about. **Their way through it,** round the courtyard and along the footpath out the front is `tools/walkers/arcade_line.mjs` (`WALKS` in it): run it after `inverloch_walks.py`, then `inverloch_steps.js`.
- Verandah roofs start just inside the shops' faces now, not on the line behind them: where two met, their ends were in the same plane.

Checked: `tools/test-inverloch-arcade.mjs`; walked through and round the courtyard against the town's real walls at every width a view can need; `tools/flicker/check.js inverloch ... -120 -374 24`; by eye at
phone and desktop size, on Auto and Ultra. Not on a real iPhone.

## Inverloch: what the GPS knows (23 December 2026)

Ash: "update the gps so it knows about new locations including these" and "Scan for other missing things in the gps like netball courts, skate park, war things, boat ramp, as many as you can find".
Typing "netball", "war" or "toilets" found little or nothing: the popular places could only be picked from the list, not typed.

- **`inverloch-gps.mjs`** is the list, by group, with the other words each place is found by. The popular places are still in `app.html` (`invPlaces`), as some follow the town's own pieces.
  Toilets, car parks and bus stops are `quiet`: they come up when you type, not in the list before you do.
- **Where from:** OpenStreetMap, Vicmap Features of Interest and Vicmap Address (State of Victoria, CC BY 4.0), and the town's own pieces. Each one was jumped to and routed to
  from the town centre, and looked at from above (not the bus stops). Point Smythe is the one with no road from town, and says so.
- **Search order:** the exact name, then whole words, then beginnings, then nearest. "War" gives the memorial before Warrawee.
- **The Amazon shipwreck's** pin was by a guide's directions until 27 December 2026. It's at the wreck itself now, where she was surveyed ("Inverloch: the wreck of the Amazon"). The BMX jumps weren't in the model.
- **Not placed:** the Men's Shed and the Memorial Rose Garden. Nothing found says where in the reserve, or outside which building, they are.
- To add one: a line in `PLACES`, raise the `?v=` in `app.html`, and `node --test tools/test-inverloch-gps.mjs`.

## The loading screens: Moorooka Prime and Inverloch Prime (23 December 2026)

Ash: "Update the loading screens to say moorooka prime and similar for Inverloch", then "Add a nice image relevant to the town on the loader. A first person thing of something the
person will recognise".

- **Moorooka Prime** is over the vet's joke sign on Beaudesert Road, **Inverloch Prime** over the Rotary clock and the war memorial. Both were taken in Explore at eye height, at High, and
  lightened a little: `town3d/loading/<town>-wide.webp` (1600 x 1000) and `-tall.webp` (900 x 1600, for a screen taller than it's wide), 24 to 57 KB each. Only one is fetched. Where
  they were taken from is in New to check.
- **It's drawn twice, and the two have to match.** `build.py`'s `exBoot` is the page's first paint, before the script runs, and `.ex-load.pic` in `app.html` takes over from it. Everything
  is a set way up from the bottom in both, so nothing moves as it changes over.
- **To change a picture**, replace the file and put a new `?v=` in `app.html`'s style (`build.py` reads it from there).
- **Moorooka's was taken again on 24 December 2026,** once Ash had taken the fence out from in front of the sign in the game ("remove the fence from this screenshot, it's been updated in
  the game"). That fence came out through the construction worker's Save, so it's in the Worker's edits (`EDITS_API` + `moorooka/all`), not in this repo: a picture taken from a local build
  needs those edits loaded, or it shows things that are gone. From (-212.6, -465.1), eyes 2.2 m up, on High: wide is yaw 2.032, pitch 0.001, 56 degrees; tall is yaw 1.93, pitch -0.02,
  72 degrees. Both lightened with a gamma of 0.83. The sign has its own joke, not one a player has put up. Later the same day it was taken again from the same
  spot, for the new Durack Street side behind the sign, with High fixed (`localStorage` `an3d-moo`, `{"gv":2,"lock":"high"}`): a slow computer drops a level part way, and the trees and the ground go with it. And a third time that evening, same spot,
  for the vet's new cottage, garden and trees (that fence is out of `MOO_LITE` now as well), drawn at twice the size and shrunk, with no moving cars in it.
- Logan's is as it was: plain, "Loading Logan 3D model".
- When it's fetched and let go: with the page, before the model, and gone once the town is up. If the Move stick drops on Ash's iPhone after this, it's one to rule out.

### The loading screen never lifts onto a blank screen (24 December 2026)

Ash, with a screenshot of Inverloch as plain navy, the two sticks, and Share on top of Exit explore: "Bug, Inverloch opened like this". That's Explore before the town is in (Share and Exit explore are fine once it is). Three ways in,
each made to happen in a browser at phone size:

- **45 s without a town** (Logan 90 s): the loading screen lifted whatever had happened. Now it stays, says it's taking longer than usual and has a Try again button (`EX_SLOW`).
- **Away in another app while it loaded:** the time away counted towards the 45 s, so it lifted as you came back. Now only time on the page counts.
- **The town starting itself again** (the phone took back the graphics memory): the first try's watcher took down the second try's loading screen, about half the time. Now it leaves it alone (`T.again`, set in `fail`).

It's the watcher in `townModelOpen`. What loads, when, and every input are as they were. `tools/test-inverloch-loader-stays.mjs` runs that watcher.

### The loading messages (24 December 2026)

Ash: "make more lines about loading, almost there etc", then the same day "the loading messages feel jittery and change too fast". `EX_LINES`, `EX_NEARLY` and `exLines` in `app.html`.

- **A new line every 5 s** (`EX_SAY`, was 2.8 s), fading out and in over 0.7 s each (`EX_FADE`, was 0.25 to 0.3). So "Good things take time" is second, at the 5 s Ash asked for on 15 November.
- **"Nearly there" waits its turn.** It used to replace the line you were reading part way through, with no fade: the jump. Now that line has its time out and fades, and the new ones start after it. On a
  quick load the screen can lift before "Nearly there" shows at all.
- **The device's own letters** (`system-ui`), as the name above has. The site's font comes from the internet part way through the loading, and the words changed shape as it landed.
- The fades are the browser's own (`q.animate`), so they go on while the page is busy building the town. Nothing about what loads, or when the screen lifts, is touched.

### When the loading screen lifts (23 December 2026)

Ash: "remove start now, let it load a little longer so its not jittery on start". It had gone as soon as it was up for 3.5 s and the frames looked smooth, or after 10 s, with a Start now button from 4 s.

- **What made it jittery:** most of the heavy work came just after it lifted. Counted in a browser on a first visit, with the switch to the sharp graphics:

  | After it lifts, standing still | Shader programs built | Pictures sent to the graphics chip | Shapes |
  | --- | --- | --- | --- |
  | Moorooka, before | 37 | 117 MB | 81 MB |
  | Moorooka, now | 0 | 0 MB | 0.4 MB |
  | Inverloch, before | 40 | 17 MB | 13 MB |
  | Inverloch, now | 0 | 0 MB | 2 MB |

  (The test browser has no graphics chip and takes many seconds over what a phone does in one, so "now" was counted with the time limits lifted. On a phone that needs more than 15 s, the rest still
  comes after.)
- **It waits, in this order,** all in `townModelOpen` (`app.html`): the switch to sharp graphics (`T.pair.sharpening`) and Inverloch's Glade (`T.gladeLoad.busy`, up to 10 s), then the town really drawn behind the picture (`#exBoot` hides everything under
  the loading screen, and in the test browser a hidden canvas's frames looked smooth when they weren't), then one look all the way round (`T.lookOff`, drawn only: the player doesn't turn, and not in Logan), then 2 s with no hitch.
- At least 5 s, and never more than 15 s, after "Nearly there". No button. If Ash says it sticks again (3 December 2026, "spinner sticks often"), `LOAD_MAX` is the one to bring down.
- **Inverloch's is shorter** (24 December 2026, Ash: "The Inverloch loader is taking a bit long. Decrease the maximum load time. There is a forced wait in atm. Dial it down"): at least 1.5 s, never more than 8 s,
  up to 5 s for the Glade, and 1 s with no hitch (`QUICK`). Same order. **Moorooka's is the same since 27 December 2026** (it had the full 5 to 15 s till then); Logan is as it was. A device that needs more than 8 s has the rest come in after, as it did past 15 s. If the start is jittery there again, or the
  Move stick drops, raise it before looking elsewhere.
- **Nothing new runs once you're playing:** it's the same work, sooner. If the Move stick drops after this, it's still one to rule out.

## Inverloch: the top of A'Beckett Street (23 December 2026)

Ash: "look for businesses near the top of abeckett street. before the dentist. add more detail. include the fire station". The motels both call the Sandy Mount Avenue end the top. The model had
plain two-storey boxes with shop windows there, one for half of the fire station, and nothing at all on Saltwater House's corner.

- **`town3d/inverloch-abeckett-top.mjs`** builds the CFA fire station (28), the Inverloch Central Motor Inn (32 to 34), the telephone exchange (26), the Motel on A'Beckett (24), the Warrawee Club (22),
  the food van court (20A to D: Invy Kebab's and Coffee at Bev's) and Saltwater House (39), with their driveways, fences, signs and trees. About 27,000 triangles in 17 parts, and five small drawn pictures
  (bricks, boards, roof tiles, ribs, and the signs).
- **Where things are:** Vicmap's lots and addresses (CC BY 4.0), OpenStreetMap's outlines (ODbL), and Vicmap's aerial photo read by eye. Good to half a metre or so. Tall roofs lean east in that photo by about 20 cm for
  each metre up, which is taken off.
- **What they look like:** looked at in Google Street View (October 2025), the Sentinel-Times' pictures of the brigade (2026) and Saltwater House's own website, and drawn by hand. Widths and heights on the fronts were
  worked out from their angles. No one's picture or logo is in here. **Guesses:** the backs, the sides you can't see, inside the open bay, and how long the pumper is (the real one is an Isuzu, 27 years old).
- **The floors are level and the street isn't.** Explore's hills are half as high again as life, so the fire station's lot falls 2.7 m along its front, not 1.8. The bays' floor is at the height of the ground by the west
  door, the concrete out the front twists down to meet the footpath, and the office is half a metre lower behind the red wall. You and cars stand on all of it through `T.pads`.
- **Driveways** cross the verge on pieces of their own (`crossover`, `WAYS`), pulled towards you as the model's streets are. The verge's grass opens where the real
  driveways are now (`lawn` in `invCentreFootpaths`, `app.html`). The ground pieces that only follow the land (`on3`, `over3` and the like) go in as heights over it (`onGround`): the land is up to 10 cm different at
  each graphics level.
- **Cards** for all seven, and Avid Dental's hours on the dentist's (its own website, 27 A'Beckett). `s: "council"` is Bass Coast Shire's directory. The fire station has no phone number on its card: the only one
  found was Google's. https://inverloch.prime3d.au/fire-station opens there.
- **Left out on purpose:** the mini golf beside the Warrawee Club. It's in Street View, but it's listed as closed for good, and the new one is on Wonthaggi Road.
- **The back of the fire station**, its tower, shed and drive, and the RSL's hall beside it, came later from photos: `inverloch-cfa.mjs` ("Rod's list", below).
- **Not done:** the houses and units at 29 to 37 across the road, which are still the model's own.

## Inverloch: the Glade's one path, and its car park (23 December 2026)

Ash, with a picture from the bottom of the wooden stairs: "Look for photos of the glade, there is one path here". Then, with a satellite picture: "also add the carpark near the glade".

- **What it's from.** Ash's satellite picture, lined up on the mapped streets, the Soundshell's roof, the shelter's and the houses round it (within a metre of each), and OpenStreetMap.
  Checked against a second aerial of March 2022, which shows the same path and the same car park, and
  [Council's photo of the Soundshell](https://eventvenuesgippsland.com.au/venues/inverloch-glade/) (March 2021), which shows the path leaving its side. None of the pictures is in the repo.
- **The path** is one strip 2.8 m wide in `town.json`: from the foreshore path, up past the wooden stairs' path, along the lawn and round to the side of the Soundshell. The part below the
  stairs was 1.8 m. The Lions' 65 surveyed market stalls line both sides of it and all clear it by 40 cm or more, which is a second check on where it is, and their drone photo shows it too
  (`NATIVE_PATHS`; `town3d/glade-soundshell.md`, "Market day").
- **The foreshore path** by the car park moved up to 3 m towards the sea, to where the pictures have it. OpenStreetMap's line went through the parked cars.
- **The car park** (gravel with no lines since 27 December, off Rod's photos: `inverloch-ramsey-foreshore.mjs`, below) isn't on OpenStreetMap. It was three lots in `tools/inverloch/lots.py`, 45 bays: "The Glade" (in off Ramsey Boulevard round a grass island, 20 bays under the trees to the
  east, 18 along the foreshore path) and two short rows nose in off the road, with the power pole's bit of grass between them. Sandy edges, no kerbs.
- **Estimated:** which bays have lines (the last 9 to the south-west are on bare earth and have none), how many fit, the trees, and what's parked where. Under the trees to the
  east the pictures don't show the bays, only cars between the branches.
- Run again after it: `tools/inverloch/kerbs.py`, `tools/inverloch/road-lines.mjs` (no change) and `tools/walkers/inverloch_walks.py` then `arcade_line.mjs`, so people walk along the new path.

## Inverloch: nothing coming up through anything else (23 December 2026)

Ash, with a picture of A'Beckett Street west of Alma Street: "look around inverloch for random artifacts like this one. fix accordingly". Old concrete was coming up through new
grass in jagged bits. Every flat thing within 80 cm of the ground (2.4 million triangles) was looked at from above for places where one goes through another of a different
colour: about 950 bigger than 0.05 square metres, in five kinds.

- **A'Beckett Street's grass** (`lawn` in `invCentreFootpaths`) was one flat piece every 5 m, 33 cm over the ground, on concrete that's 21 to 39 cm over it. It's laid on the concrete as it
  really lies.
- **Paving with the ground coming up through it:** driveways, yards, patios. They're laid flat or from corner to corner, and the ground bulges in between. `anSettle`, in the model
  (`apply_settle` in `tools/lidar/model_lidar.py`), looks at every piece the app adds and lifts it to just over the ground where the ground comes through, and nowhere else. So a new
  driveway is right without anyone doing anything. **Not one with an `onMesh`**: check those yourself.
- **Verandah floors** on about 450 of the model's houses were level with the ground under the middle of the house, so on a slope half of it was under the lawn (`apply_decks`).
- **The road through the kerb's channel,** 355 places: the channel goes up over it (`build` in `inverloch-kerbs.mjs`). It's about 0.3 s more of the opening in the slow test browser.
- **Scraps in the ground pictures:** 42 slivers and worms of old concrete and asphalt, and hairlines of grass between two drives (`tools/ground/inverloch/scraps.py`).
- The Inlet's dining deck is 28 cm higher: The Esplanade, 47 cm over the ground there, came up through its boards.

**On a computer it was worse, about 4,000 places, and the kerbs were gone.** "One ground for the whole visit", below, was found and fixed the same night in another chat, and its ground is the one
kept. This adds to its fix for the kerbs: the first town's materials get the haze a second time in the next town, and then the shader doesn't compile and nothing's drawn, so the grass up to the
kerbs and the driveways over the footpaths wait, unseen, until they have the new town's ground (`fresh` in `inverloch-kerbs.mjs` and `inverloch-driveways.mjs`).

The new driveways at the top of A'Beckett Street had the old concrete footpath as a pale line across them. Over the model's own concrete they take their height from it (`clear` in
`inverloch-abeckett-top.mjs`), and a drive starts as high as the way over the path ends and comes down in 2 m (`down`), so there's no step across it.

Since the coast out to Shack Bay went in, the grass up to the kerbs had the ground picture from there, stretched, wherever the plan leaves the ground to the picture. `earth()` in both files takes the piece
with the middle of the town in it.

**`tools/flicker/poke.js` finds them.** Run it after adding a lot of paving, at `medium`, `high` and `swap` (the change from Low to High). Some of what it lists is meant: shrubs, and paving that goes in under
a lawn at its edge. Left as they are: the grass up to a kerb lies over the first hand's width of some driveways and paths. Tests: `tools/test-inverloch-poke.mjs`.

## Inverloch: Market day stays how Ash leaves it (23 December 2026)

Ash: "If I turn the market on in Inverloch, leave it on. For all players to see. And vica versa".

- Turned on or off while playing as Ash (the button or Settings), it's kept on his Worker and every player's market follows (`invMarketDay` in
  `app.html`; `tools/posts-worker/README.md`, "Market day"). Anyone else's press changes only their own screen, as before.
- Asked for within 400 m of the Glade, then every 30 s there. Nothing is asked for or put up under a held thumb, in a race or in a T-rex fight, and
  nothing is redone unless Ash changed it. If you're standing where a stall goes, it waits until you move.
- New for the sticks: with the market left on, the stalls now go up by themselves as you come to the Glade (9 ms on a slow test machine, once). If a
  stick drops near the Glade, turn Market day off first, then take this out.
- `node --test tools/test-inverloch-market-day-shared.mjs`.

## Inverloch: the Glade goes in behind the loading screen (24 December 2026)

Ash: "Build the Glade market before play starts" was number 4 of the lag check. You start 270 m from the Soundshell and the Glade was fetched at 250, so it always went in as you walked your first 20 m, in one hitch.

- **`T.gladeLoad.early()`** starts it as the town comes up behind the loading screen, which waits for it (`busy`) but never past its own 10 s. If it isn't in by then, or can't be fetched, it goes on as it used to. Market day is asked for
  at the same time, and the stalls go up there too if the answer's in time.
- **Picking the stalls' sites** was most of the hitch: about a tenth of a second, 65 sites against every path, wall and each other. A circle round each rules nearly all of it out first: 10 to 20 times quicker, the same 65 sites.
- It costs everyone the Glade's 550 KB (before it's compressed), even if they never go there.
- **This changes what loads at the start,** so it's one for Ash's iPhone, by itself. It was joined with [#1498](https://github.com/Ashley-Pettit/3dModels/pull/1498) (the steadier start) the same day: the loading screen
  waits for the Glade and the sharp graphics, then has its look all the way round, so the Glade's in that too.

Tests: `tools/test-inverloch-glade-lazy.mjs`, `tools/test-inverloch-market-sites.mjs`.

## Inverloch: one ground for the whole visit, and nothing sunk in the paving (23 December 2026)

Ash, with pictures: "try again to fix, no good, carpark near env centre", then "oh actually its a view distance issue"; "raise chair, inside of concerete"; "car in dirt"; "person stuck and in
concrete"; "car in concrete, look for more like this"; "straighten carparks"; "remove collison from these tables so i can walk thru"; "lines on bowls club are floating".

**What was behind most of it: the graphics changing mid-visit.** A computer opens on Low and swaps High in a few seconds later. Two things went wrong at the swap:

- **The ground moved.** High measured it every 10 m, Low and Medium every 20 m. What the app lays by height (kerbs, driveways, asphalt patches, its own cars) stayed at Low's heights. By the
  Environment Centre an asphalt strip ended up 11 cm over the road and hid 5.8 m of the bay line. Now `townModelPair` picks one step for the visit (`globalThis.anGroundStep`): 10 m if High is where
  it's headed, 20 m if not. A phone is as it was. Opening took no longer here.
- **The kerbs went black.** `inverloch-kerbs.mjs` shares one material between all its pieces, and after the swap it was still the old model's, with none of the new one's light on it. The kerbs and
  driveways start afresh in each model now. Anything that keeps a material or a mesh from `onMesh` has to do the same.

**To see faults like these, look after the swap**: `await BS.town.pair.setGraphics("high")` in a test browser, which stays on Low by itself without a graphics chip.

**Standing on top.** The model put its parked cars on its own streets, and its people on bare ground, under the footpaths laid since.

- `globalThis.anStandY` is `T.footY`, set once everything is laid. The model's `sit` asks it for each wheel, and `anResit` puts the cars already there on top.
- The people round the shops walk `inverloch-walks.json` (`anPeople` in `townWalkers`), within about 60 m of where the model had them. The rest keep to their own spots, at the right height.
- What stands outside the outer shops (`stood` in `townModelExtras`) is set down last, on the finished paving.
- `T.footY` knows all the town centre's paving now: it had missed the paths round The Hub, Reilly Street, the arcade's floor and the paths in the car park.

Checked by reading every flat surface the town draws and comparing it with 1,906 cars, 273 people and 26,000 small things. What's left under paving is plants, and the feet of posts and walls.

**Also:** the lines on the greens, ovals and courts are laid every 1.5 m and 3.5 cm up (each was one straight piece from corner to corner, 22 cm up). Reilly Street's rows of bays are each one
straight line. The tables and umbrellas at Inlet Fish & Chips aren't solid.

**`inverloch-model-v78-13cee243.js?v=34`** is patched by hand (rebuilding from source loses it, so put it back): `anGroundStep1`, `anLife1`, `anStand1`, `anResit1`, `anPeople1` and `anLines1`.
`node --test tools/test-inverloch-stand-on-top.mjs` looks for them.

## Inverloch: a house for sale you can walk into (23 December 2026; its inside made up since 25 December 2026)

Ash, 25 December 2026: "With the house you can walk in in Inverloch, move rooms around, make it a nicely styled house but not the real thing. Put up a sign on a wall stating for privacy reasons this is not
the real inside of this house." It's **1 Albatross Drive**, the example of a house in high detail.

- **`town3d/inverloch-open-house.mjs`** is the whole house: `WALLS` (each with its doors and windows), `ROOMS`, `SOLID` (what you can't walk through) and the furniture, in metres from its own south front corner.
  **The inside is not the real one, and must stay that way:** the rooms, their sizes, the walls between them and everything in them are made up. Take nothing for it from a listing's plan or photos, and put in no alarms,
  cameras or locks. The outside is the house's own, as seen from the street, so its windows and outside doors are where they are. The sign (`SIGN`) hangs in the entry and again straight ahead of the front door.
  Its card says it's the example (`T.openHouse.address`). **If it sells,** take it off `sales.csv` as usual; a test then says so. Take the word off the card with it, and the OPEN board.
- **Contacting the agent** (Ash, 25 December 2026: "On the for sale sign offer multiple ways of contacting the agent"): Call, Text (a mobile), Email or Enquire, and Website, under who it's listed with. `CONTACTS` in
  `inverloch-sales.mjs`, by agency, with `OWN` for a listing whose agent is someone else. Office details where there are any, no names, nothing for a private seller. Moorooka's
  cards have them too, since later that day. **Inverloch's don't any more** (`LINK_ONLY`): see "Rod's Christmas afternoon list", below.
- **The two offers on every for sale sign's card** (`inverloch-sales.mjs`, so Moorooka's signs too). Ash: "1 - see an example high res house with walk in. 2 - please make this house high res $50. Currently free. Triggers
  email to Ashley@digital380.com.au. Person declares if owner or licensed agent with authority." The first goes to the front of the example house (in Moorooka it opens Inverloch there). The second asks owner or licensed
  agent, a name, the agency and licence number, and a tick for the declaration that authorises **the real house, inside and out** (Ash: "If they authorise we will make the real house"), then opens the person's own email app with it all written (`email`). **They press Send:** the site has no server that can send email, and nothing
  typed is kept or sent anywhere else. It said $50, currently free, until 26 December. Now it's Rod's wording
  (`OFFER`): "Contact us if you'd like a free high res upgrade", since a price puts people off while the site has few users. If it's ever charged for, say so there, in `P.ask` and in `email`.
- **The ground:** `tools/inverloch/open_house.py` levels it. The block climbs 85 cm, front to back, and below High the town's heights are only every 20 m, so moving those can't make a floor. It adds a finer patch
  (`fine` in `town3d/wider/town.json`, as Eagles Nest's cliffs have), the same at every quality. **Run it again after `tools/inverloch/wider/build.py`**, which writes that file afresh.
- **Light:** the inside is lit evenly (`unlit`), as with the lights on, so it's bright by day and glows at night. Nothing in it casts a shadow. It's drawn within 70 m; from further off the windows are plain dark glass. Built once as the
  town opens: about 26,000 triangles in five parts, 1.2 MB, one small picture drawn on the spot (the sign), nothing fetched later.
- **On foot indoors** (`T.openHouse.holds`): 0.4 of the usual pace, eyes at 1.7 m, a small hop, first person only, the view starts at 10 cm and you can get within 30 cm of a wall (`bsRoom`, `bsNearWall`), since the doorways are 90 cm.
  `slide`'s `round` (`src/explore/collision.mjs`) goes round a doorway's corner where it used to stop dead. The "stuck" helper is left out in there: it thought you were inside the walls and threw you across the house.
- **Tests:** `tools/test-inverloch-open-house.mjs` walks from the footpath into every room at 35 cm off the walls, and checks there's nowhere you can get into a wall.

**Getting round it (24 December 2026).** Ash: "That needs work, I can't walk around it", then "Sorry in hindsight I can walk around it fine now", then "Continue for testing". What was
found by playing it at 60 frames a second at phone size: a stick got through a doorway 94 times in 100 when it was a bit off line, and a tap got you to what you'd tapped 26 times in 100,
because it was taken as the ground behind the wall and walked at in a straight line. Now:
- *Taps* (`tap`, `spot`, `way`, and `pick` and `route` which need no model, in `inverloch-open-house.mjs`): the first wall, window, thing or floor along the tap, the nearest place to stand
  on your side of it, and the way there on a 10 cm map of the house and a strip round it (0.5 MB, made while the town loads). `F.goTo.via` in `app.html` is the corners to go by, walked by
  `bsGoVia`, which turns the view with you instead of the street's big turn. Only when the way there touches the house or it's in between; every other tap is as it was. 99 in 100 now; the
  others are taps on the for sale sign, which put its card up.
- *Doorways*: some 10 to 15 cm wider where the wall had room, you can stand 18 cm from a wall in there (it was 30, and the view starts at 7 cm, not 10), and caught on a door frame you're
  taken along to the doorway if it's within half a metre (`bsToDoor`). Up against a wall in there you're no longer taken for stuck (`bsUnstick`).
- *The view* opens out to 54 degrees across on a phone held upright (it's 37 in the street), coming on over the last 2 m to a door (`bsHouseLens`, `wide`).
- *Pace* indoors: 3.6 m/s with the stick or a tap, 2.8 with the keys, 6.1 with Shift.
- Walls that face different ways are further apart in shade, so corners and doorways show.

## Inverloch: a clear way along A'Beckett Street, from the fish and chip shop to the dentist (24 December 2026)

Ash, with a picture outside Inlet Fish & Chips: "In real life I can walk down this footpath. Check the footpaths of a Beckett street from the fish and chip shop to the dentist. There is always a
clear place for pedestrians to walk. Even if there are tables."

Both sides were measured every 10 cm: what's drawn between 25 cm and 1.9 m up, and what stops you. The widest way through, before and after:

| | before | after |
|---|---|---|
| Fish and chip side, past what you see | 0.8 m | 1.8 m |
| Pub side, past what you see | 0.6 m | 1.4 m, between the red chairs and the garden bed at x -155; 1.5 m or more everywhere else |
| Solid posts with nothing drawn there | 8 | 0 |

- **Inlet Fish & Chips** (`inlet()` in `townModelExtras`): the tables stood side on in the middle of the path. In Ash's Street View pictures they're end on to the glass, the umbrellas folded between them, the bin at
  the kerb, and the sign tower's posts by the wall and out near the kerb, so you walk outside the tables and under the tower. Still nothing solid about the tables.
- **By the fenced block:** a street tree stood in the middle of the path with a street light inside it. The pictures show no tree there, so it's gone (`INV_TOWN.t`), and the light is at the kerb.
- **Posts you couldn't see:** the town centre leaves out what belongs to a building it doesn't draw, but asked only whether a post was in the block. `block.stands` asks both the same question.
- **What you stand on:** the pub's walkway counts right up to the wall (`up` on a slab), where you dropped 30 cm through the brick band, and a seam up to 30 cm wide between two slabs is paving too.
- **The people:** `inverloch-walks.json` worked out again (`tools/walkers/inverloch_walks.py`, then `arcade_line.mjs`), so they walk past the fish and chip shop, where their way used to break.

## Inverloch: read about the landmarks, join the clubs, book a table (25 December 2026)

Ash, of the Ripple: "If I walk near the boat within 5m I want to be able to click and read about it. Add an indicator so a player knows they can", then "Do this for similar landmarks around Inverloch, render real information
inside the app", "At the yacht club add a sign want to join the yacht club, link to their website", "Same for scouts" and "If I click a restaurant I want it to say want to make a booking in real life? Link to their website if clicked". Later that day: "Drop the words go to their website. If they press the yellow btn just go there", so the yellow button only asks the question.

- `town3d/inverloch-landmarks.mjs` (`T.lands`): seven landmarks and seven signs, in one list. A tap works as a shop's does: within 5 m the card opens, further off you walk up. The card is the shops' (`.bs-shop`).
- **The indicator** is in the town, not on the page: a yellow "Tap to read" sign ("Click" with a mouse) by the nearest landmark from 25 m, turned to you, bobbing once you're within 5 m. Only its matrix changes, so nothing comes or goes under a thumb.
- **How big it is** (Ash, 25 December 2026: "Tap to read, too large. Esp on war memorial", then, once it was one size from any distance, "still too large from far but is too small from close"): about a third of a phone's width within 3.5 m
  and never more, a quarter at 5 m, an eighth at 12 m. `tag` on a landmark is how high its sign hangs: the memorial's is at 2.5 m, on the bare stone above the plaque, and comes down towards eye level as you step in, so it stays in view. The
  spot that takes a tap doesn't shrink as much as the sign does.
- **What it says** is in our own words from the sources each card lists, all checked on 25 December 2026. Left out because sources disagree or say little: what the Ripple's fare was (5 shillings or £5), the year she sank, when the replica was
  built, and anything about the Rotary clock. To add one, add a line to `LANDMARKS`: a card needs at least one source.
- **The two signs are ours,** not the clubs': plain letters, no emblems. The scouts' goes to Scouts Victoria's join page, as its own page for 1st Inverloch comes up empty (25 December 2026).
- **Booking a table:** `books` in `inverloch-shops.mjs` picks them by what they are (restaurant, pub, bistro, dinner, wine bar), so Moorooka's have it too.
- **The other businesses' yellow button** (Ash, 26 December 2026, of The Local: "have a button that say verbatim Order a coffee in real life - opens their website", then "Can you add similar as appropriate to other businesses"):
  `ASKS` in `inverloch-shops.mjs` has the words by what a business is (`k`), the first line that fits, and `asks` is what the card shows. 74 more in Inverloch and 135 in Moorooka. One tap to its own website, or it rings if it hasn't one;
  a line ending in 1 needs a website, as nobody rings a shop to buy a toy. `btn` on a business gives it its own words (the library, the museum), or "" for none. The cafes' words are Ash's, so leave them as they are.
- **No button, on purpose:** bottle shops, tobacconists and breweries that don't say they take bookings (children play this), schools and childcare, funerals, churches, pathology, the fire brigade, the councillor, banks, petrol, and
  anyone who only sells to the trade. Hiker and Slipstream do take bookings for a table (checked 26 December 2026), so they ask as a pub does. The words don't promise you can do it all online: some of the sites only have a menu or a phone number.
- **Light:** one 512 by 512 picture and two draws. No listeners but the card's own buttons.

- **Five more signs, off Rod's links** (Ash, 25 December 2026: "Do rod community groups"): the Amazon 1863 Project by the wreck, the Lions at their Den, the surf club, the fire brigade and the SES. The last two open the Facebook pages he
  sent, and their boards say so. The picture went from 512 x 512 to 512 x 1024 for them, about 1.4 MB more on the graphics chip, and it's still two draws. **It's full now:** another sign needs a taller one (`TALL`), as the wreck's info button did on 27 December 2026 (512 x 1152). Things change, so the
  cards leave out fees, which groups are full, and anyone's name or number but the SES's 132 500.

Tests: `tools/test-inverloch-landmarks.mjs`. The cards looked at in a browser at iPhone 13 size. Not tried on a real phone.

## Inverloch: the wreck of the Amazon (27 December 2026)

Ash: "Research the sunken ship near Inverloch surf beach. Add it. Add an info button". She's the *Amazon*, a wooden three-masted barque, 40 m long, built in Jersey in 1855 and driven ashore here on 15 December 1863. Everyone got off alive. The link to
send is <https://ashley-pettit.github.io/3dModels/amazon-wreck/>.

- **Where:** 38.64874 S 145.69653 E, 28.5 m long and side on to the beach. That's Heritage Victoria and Flinders University's GPS point (good to about 3 m) and tape from November 2018
  ([the report](https://inverlochhistory.com/wp-content/uploads/The_Amazon_Shipwreck_Project_Report_2019.pdf), CC BY 4.0). It comes out between the town's tide marks, so **the real tide covers her and uncovers her**: high water leaves the tips of a few ribs.
- **What's drawn** (`town3d/inverloch-amazon.mjs`, `T.amazon`): ribs in pairs down both sides, some planks still on them, two lengths of the timber over her keel, the ballast stones, rusted iron and weed. The report says "ballast stones and wooden frames". How the timbers
  look is off the Amazon 1863 Project's [photos of 11 October 2025](https://amazon1863.org.au/spring-2025-reveal-update/), the last time any of her was out of the sand.
- **Guesses:** which ribs stand and how high, the planks, how the stones lie and the timbers lying about. Nobody has published a plan of this part of her, and in real life she's mostly under sand. The card says so.
- **Not in:** her bow. It broke off, a storm floated it 60 to 70 m along the beach in September 2024, and since September 2026 it's been under the new dune. Heritage Victoria's 3D scan of it is
  [on Sketchfab](https://sketchfab.com/3d-models/amazon-bow-section-03092024-55b16f54b9bc41fa8332babf3cf2e3ca) (CC BY 4.0, 2.7 million triangles); the card has a button to it. None of anyone's photos are in the repo.
- **The info button** is a blue board with a big yellow "i" by her east end, held over head height so you see her under it. It's her entry in `inverloch-landmarks.mjs`: `board` on a landmark stands one by it that opens the same card. The yellow "Tap to read" sign hangs by her
  too, once you're nearer to her than to the board. The link, the GPS, the Inverloch Prime menu and New to check all put you where one tap on the board opens the card, with all of her in view on an iPhone.
- **The story** is in our own words from the four pages the card links. Sources disagree on the day (the ship's log, the survey and the heritage database say the 15th) and on when help came (the 21st or the 23rd: "about a week").
- **Light:** 6,476 triangles (3,358 on a phone) and one picture 256 px square (128 on a phone), in one draw, not drawn from more than 800 m off. It isn't on Rod's list, which has no room left for it. It's all made and sent behind the loading screen; in play it checks how far off you are
  four times a second. No listener, timer or fetch. You walk round her, not through her.

Tests: `tools/test-inverloch-amazon.mjs`, `tools/test-inverloch-landmarks.mjs`. Looked at in a browser at iPhone 13 and computer sizes, at low and high water. **Not tried on a real iPhone.**

## Inverloch and Moorooka: tap a business from Sky view (26 December 2026)

Ash: "On sky view I want to be able to click businesses for hours and bookings".

- **What it does:** a click or short tap on a business's front, verandah, roof or floating name opens the card you get on foot (hours, phone, website, the yellow booking button). A tap on anything else puts it away, as does moving on or going back On foot.
  On foot nothing's changed: still within 5 m, or it walks you up.
- **Which one a roof is:** `P.under` in `inverloch-shops.mjs`. The first front, or roof at 4 m up, the tap comes to. A roof belongs to the front it's behind: 10 m back (`NEAR`) without asking, as Moorooka's strip has no walls in `solidAt`, then on to 32 m (`DEEP`)
  only while there's building all the way. Of two back to back, the nearer front. Up to 160 m off (`SKY`). Where shops share a roof (upstairs, or round a corner) it can be the neighbour's: tap the front for the exact one.
- **For sale signs come first,** and with their pins on, a pin does. A double click (or Google Earth style's double tap) still zooms: with a mouse, or in that style, the card waits 0.3 s to see it isn't one, as it would be in the way of the second.
- **The sticks:** no new listener. It's called from the map's own `pointerup` (`gest`), once every finger is up, and never with a thumb on a stick. Nothing's fetched or drawn.
- **Moorooka's import of `inverloch-shops.mjs`** has its own `?v=`: raise it with the one in `app.html`.

Tests: `tools/test-inverloch-shops.mjs` and `tools/test-inverloch-moorooka-shops.mjs`.

## Inverloch: the second SES truck, to drive (25 December 2026)

Ash: "Make 2nd ses truck the same as the first. So I can drive it". The copy of the truck that `invSesHq` stood out the front of 23 Bear Street (10 December) is a ride now: the same `ses: true` as Rescue 31 in `TOWN_RIDES`, with
`hq: true` for where Jump to stands you. So it has Code 1, Lights, the radio's call-outs and the ladder, and it's a boat in the water. It's after Rescue 31 in the list on purpose: whatever wants "the" SES vehicle (Rod's start, Jump to) takes the
first. On foot at a job, the card points back to whichever of the two you came in (`sesMine`).

## Inverloch: footy on the oval and netball on the court (24 December 2026)

Ash, with a picture of a netball game and one of a footy game: "Add these uniforms to the people and make them play. Remove the other people from the area or move to around the field.
Keep it low memory", then "They don't need to play properly".

- `town3d/inverloch-players.mjs` (`T.players`): eighteen a side on the Recreation Reserve's oval, seven a side on the court nearest the pavilion. They run, kick, mark, pass, defend and shoot, in a
  loose way with no score, umpire or rules to speak of. Each player's game is their own: it isn't sent to anybody else in town.
- **Uniforms:** the pictures' colours in plain shapes. Navy, white and gold against blue, white and maroon hoops; navy to teal with gold against black with white, with positions front and back.
  **Left out on purpose:** the club emblems, league and maker's badges, sponsors, the artwork on the netball dress, and anybody's likeness.
- **Who was there:** the 14 people the model stood on the oval are the same copies, moved: 11 to 4 m outside the boundary line and 3 beside the court, facing the game (`WATCH`).
  They stand on what's been laid there (`foot`, which asks `T.footY`): two of them were in the grass bank in front of the football club's rooms up to their chests (Ash, 25 December 2026: "a few ppl are inside dirt").
- **Memory:** about 141 KB in all, 13 draws, no pictures, no new shader (it's the townspeople's own material). Only drawn and worked out within 180 m (260 until 25 December 2026, when Ash asked for them to stop at the shops; how high you are counts too), 30 times a second (0.2 ms each time on a computer without
  a graphics chip); the letters within 60 m. No listeners and nothing to load later.
- **Two kids at the skate park next door** (Ash, 25 December 2026: "Add a couple of kids staking at stake park. Keep simple for memory"): `inverloch-skaters.mjs`, put in by the same file. Each rolls to and fro on one line between two ramps, as fast as the height it has left
  to climb allows (`KIDS`: `E` is how high it has the speed for). The ramps' heights are read once, as the town opens, off what you'd walk on (`lane`, 860 spots, about 20 ms on a computer without a graphics chip). About 72 KB, six draws, no pictures, no listeners; worked out 30
  times a second within 150 m. In helmets and plain clothes, and nobody in particular. They go through you: nothing about them is solid.
- **Scouts round the fire** (`inverloch-campfire.mjs`; Ash, 25 December 2026: "Add scouts near the scout hall"): five scouts and their leader at the pit the hall's own file draws, made and drawn the same way as the skating kids, and only worked
  out with you within 90 m. Three toast marshmallows, two sit on the log, and the leader waves once you're within 9 m. No badges or emblems. Guesses: the scarf's colours, and the fire (Rod's photos have an empty pit).
- **The plane has moved again since:** it's at the old airfield (the notes on Inverloch Airfield, 26 December). What follows is where it was for two days.
- **The plane** isn't on the oval any more (Ash, the same day: "move the plane off the footy field, somewhere else that makes sense near the town"). It's in the farm paddock across Bass Highway, at (17.5, -1332),
  the nearest open country to the shops: clear for 380 m ahead of it, rising 1 in 100. The oval is off the golden plane's and helicopter's random spots too (`roam`; the paddock behind has it), and the players
  no longer go round where it stood.
- A model swapped in later has a new scene: `frame` sees that and makes them again in it.

Tests: `tools/test-inverloch-players.mjs` (ten minutes of each game). Looked at in a browser on Low and High. Not tried on a phone.

## Inverloch: people playing bowls (25 December 2026)

Ash: "Add people playing bowls at the Inverloch bowls club, keep it light and only render if a player is within 50m", then "Actually follow the netball rules but decrease 260 to 200".

- `town3d/inverloch-bowlers.mjs`, put in by `inverloch-players.mjs` (`T.players`, its `green` group): eight people on two of the west green's own rinks, four in whites and four for the barefoot bowls on the
  club's chalk board. One rolls the jack, then it's two bowls each; a bowl slows evenly and curls in as it does (`along`), and finishes near the jack without going through another (`aim`). The two at the far end walk in for a
  look, the bowls roll to their end, and they bowl it all back. No score. It isn't sent to anybody else in town, and nobody is solid.
- **Light:** 9 draws and about 5,000 triangles, only within 200 m of the green (`NEAR`), and worked out 30 times a second only then. The bowls, mats and shoes go past 70 m (`CLOSE`). Five small shapes of their own (about 40 KB);
  the heads, arms, ball and square are the footy and netball players' shapes, shared, not copied. No pictures, no shadows of their own, no listeners. The footy and netball rest past 180 m now, and the bowls past 200, as he asked.
- Nobody in particular, and no club emblem or brand. They stand on what you'd stand on (`T.footY` at the middle of the green).

Tests: in `tools/test-inverloch-players.mjs`. Looked at in a browser. Not tried on a phone.

## Inverloch: people walk on the paving, not in it (24 December 2026)

Ash, with a picture from near the supermarket: "person stuck and in concrete, inverloch near supermarket".

- **Why:** people stand at `T.footY`, and a lot of the paving laid since (outside FoodWorks, 9 Williams Street's slabs, the ends of paths) is only drawn. Along the walks it stood 4 to 30 cm over their
  feet in 151 places, about 300 m in all.
- **Now:** `tools/walkers/inverloch_steps.js` reads the drawn height along every walk out of the running page and keeps it in `inverloch-walks.json` as `up`: 1,761 half metre squares, 12 KB, in the file the walkers
  already load. `stand` in `townWalkers` takes the higher of the two, for the model's own people and the ones near you. Nothing else stands on it: you, the cars and the bins still go by `T.footY`.
- **After laying or lifting paving where people walk,** run it again and raise the file's `?v=` (`--check` only says where people would be in the paving). `inverloch_walks.py` keeps the heights when it works the lines out again.
- Benches and picnic tables a walk runs through (the club rooms, the playground's path) are left alone: over 30 cm isn't paving.

## Moorooka: the chemist's row and the cottage next door, up close (24 December 2026)

Ash, with the left of Hey Moorooka's home page picture circled: "add more detail to this in the model, then retake the screenshot", "this is near moorooka shops", "and chemist". The row at
114-120 Beaudesert Road was one grey gabled box with a sign over each shop, and the cottage at 120 a plain one.

- **What it's from:** Street View, September 2026. The posts, gables, vent, corner sign and rock wall were placed by lining three of its pictures up with the survey (the walls and heights in `town.json`), so they're
  good to about 0.3 m. Older pictures (May 2024) weren't used.
- **The row** (`kind: "chemist"` in `MOO_FRONTS`, drawn by `mooChemistRow`): the front's line is the shops' own wall, 1.9 m back under a verandah on square posts, with the fascia's signs, two gables with fanned timbers
  (and one on the Pampas Street end), a hipped weathered roof, the louvred vent on its ridge, the chemist's green windows, the ramp and rail down the side, and The Cheesecake Shop's mint fascia and striped valance.
- **Out the front:** the garden from Pampas Street's corner down the footpath (bark, two courses of boulders, tussocks), a white kerb, the bays, wheel stops, the shops' tall sign and the poinciana on the verge.
- **The cottage:** tiled hips, blue roller door, awning, the arches with iron gates, brick fence and hedge, the green fence to the car park, and the three palms by the councillor's office. Its fence was a plain panel
  in `MOO_LITE`; that entry's gone.
- **The model's own two buildings are left out** (`gone` in `MOO_STYLE`), so their walls are put back for walking and driving by `mooChemistWalls`, which also has the floor of the verandah as a pad (`T.pads`).
- **Fewer things to draw than before:** the shapes go in the shops' one coloured piece, and `mooOnePicture` packs all the row's signs and windows onto one picture. A front with a lot of signs can use it too.
- The row's not on the front's old line any more, so the door plates (`doorOf`, `moorooka-shops.mjs`) and the pharmacist (`MOO_LOCALS`) moved back with it. The pharmacist stands on the verandah.
- **Left out:** the "For lease" board on the corner, which was there in September: it's an agent's name and number, and it won't stay.

## Moorooka: Beaudesert Road's shops, up close (24 December 2026)

Ash, of the chemist's row above: "the changes you made to moorooka 3d just now are very nice. Keep going up the road, do what you just did but for another 400m up the road on both sides". So: the east side from the
white building beside the ward office (126) to the Breeze apartments (216), the west side from the post office (131) to the pokies beside the Willow, and the gardens down the road's middle as far as the big fig by the gym.
All of it is in `moorooka-strip.mjs`.

- **What it's from:** Street View, September 2026: 23 of its pictures laid flat on the walls and on the ground against the survey's outlines, so it's good to about 0.3 m. The rest of the
  400 m, from 218 on, is in the section after next. (This first said there was no 2026 picture past there, which was wrong.)
- **What that showed:** the survey's outline is the edge of each *awning*. The shopfronts stand 2 to 5 m back from it, and the footpath's 5 to 6 m wide with its trees, lamps, seats and bins out by the kerb. The model
  had the walls at the awnings' edge and a 2.6 m footpath. Expect the same of other shops with awnings.
- **The survey's boxes are left out** (`gone`, by the middle of each one's corners) and drawn again in sixteen pieces along the road, each its shapes in one mesh and its signs and windows on one picture, so what's out of
  view isn't drawn. Nothing's fetched and nothing loads later. Moorooka Square's own building and the Willow's corner (`kind: "pub"`) weren't touched.
- **Lines to measure from:** `E` and `W` are the two sides, `x` along (left to right as you face the shops), `o` out towards the road from the awnings' edge, `y` up. Buildings that aren't square to those have their own.
- **Where the shops are** (`SHOPS`, `place`): it moves `MOO_FRONTS`' fronts onto the real walls and marks them `own`, so `townShops` adds only the name tags, the plates on the doors and Jump to. `hang` is how far out the
  name hangs, which the shop card goes by too (`list`, `moorooka-shops.mjs`). The shopkeepers in `MOO_LOCALS` stand by their real doors.
- **Standing and walking into things:** `floor` is a pad (`T.pads`): the paving, Moorooka Central's steps and terrace, the gym's two stairs. `walls` goes in with the survey's for walking and driving. If you move a wall or
  the paving, move them too.
- **Four small patches in `moorooka-model.js`** (`?v=108`), each a question it asks the page: `anNoShelter` (its bus shelter), `anOwnPath` (its strip of footpath), `anOwnKerb` (two bits of kerb by the Hughes Centre) and
  `anOwnTree` (one tree). `app.html` sets them before the model's built. A model built again needs them put back.
- **The light from below is green** (it's the grass), so anything facing down came out olive: every awning's underside. `tri` makes those faces' colours up for it. So a roof has to face up (`up4`, `flat`) and a ceiling
  down (`dn4`): one the wrong way round shows pale purple from above.
- **On a computer** the town opens on a lighter model and swaps to a sharper one with slightly different ground. `T.strip.swapped()` draws it again if the ground moved more than 2 cm.
- **How much it draws:** over 17 views along the strip, 467 things to draw before and 426 now, 2.05 million triangles before and 2.13 million now, and 157 MB of pictures before and 160 MB now.
- **New names since the old list:** Dubai Market, Moorooka Hot Food, Royal Group, Kabul Bazar, Cha Charcoal Grill, Brisbane Hairway, Austra Giftware, Ariana, MJ Juice and Cafe, Clarity Radiology.
- **Left out:** "For lease" boards, phone numbers on the signs, graffiti and a builder's temporary fence.


## Moorooka: two names Street View had doubled (27 December 2026)

Kingz's big sign said BARBEERSHOP, on brown, and Ranchhod Arcade was "Rannchhod" in its name tag, Go to and its share link. Both had been copied faithfully off Street View.

- **Street View is several photos joined up, and where they join it can repeat a strip.** It had doubled the E in one and the N in the other. From the next spot along, both are spelt right. If something small beside a sign is doubled as well
  (KINGZ KINGZ, on the board under the arcade's), you're looking at a join.
- **So read a name from two spots, or off the shop's own page, before it goes on a sign.** The colour too: Kingz's sign is shiny black, and the low sun had turned it brown from one side.
- The other names painted on Beaudesert Road's shops, and on every front in `MOO_FRONTS`, were read through for more of them. None stood out.
- Kingz has its hanging sign under the awning now, and its crest. In Hey Moorooka it was still in the arcade: it's at 180, and its own booking page says so.
- **The arcade's old link still works.** `was` in `tools/moorooka/links.json` lists addresses a link used to have. `build.py` makes the same page at each, and that page gives the new address as its own.

## Moorooka: the vet and the post office, up close (24 December 2026)

Ash, of a plan to bring more of Moorooka up to this: "Start with more work on the vet and post office plz". The vet at 111 Beaudesert Road was a grey box with a red lid, four dark squares for windows and a lawn, and the
post office's front was a guess at its verandah. Both are in `moorooka-strip.mjs` now: `vetHouse` and `vetGarden`, `postOfficeRow` and `postGround`.

- **What it's from:** Street View, September 2026: 20 pictures, each camera placed against the survey first, then every corner, sill, post and sign from two or more of them, so mostly good to 5 to 10 cm. Durack Street's newest
  pictures are October 2024, so its back and the car park beside it came later, below.
- **The vet** (`VET`'s numbers: `x` along the front from Durack Street, `o` out to the road, `y` metres above the sea): render over a brick base with bricks showing through, tiled gables and a hood, small paned windows, the
  porch's arch and parapet, the louvred shutters and the Vet sign on the far end, the white room at the back. `cottageWindow`, `tiled`, `barge`, `brickBand` and `patch` would do another cottage.
- **Its corner:** the ramp with its rails (you walk up it: `rampAt` is both what's drawn and where you stand), both footpaths, the dry grass up to the kerb (`KERB_V`, `kerbD`), mulch, rows of strappy plants, the clipped shrubs, the
  two trees by the road, the timber pole and the signals.
- **The joke sign stays as big as it was,** twice the real one's size and out by the road, because people read it and the game starts in front of it. Three things moved to suit: the ramp's path bends round its south post, the nearer
  tree is about a metre further along, and the timber pole is off to its side. The board has the rails its letters slide into (`letters`, in `townShops`).
- **The post office** (`PO`'s numbers, heights up from its floor, `postFL`): white boards over a long iron verandah on dark posts, a gable over each door, the red sign, dark glass nearly to the ground, the posting boxes, and Domino's,
  which steps 4 m back at its end. Names are plain lettering: POST, no logo. Its floor is level and the car park falls away, so there's a step at Domino's with a rail.
- **Out the front of it:** the bays along a grass strip between two kerbs, the sign on its pole (end on to the road), the map, the $5 board, a kerb where the model had a driveway that isn't there, the hedge in its blocks with
  yuccas behind it, the tall light and the bare poinciana (`poinciana`, with the leaves off as in September).
- **`town.json`: entries were moved, never deleted.** A parked car's colour and a tree's shape go by their place in those lists, so taking one out changes every one after it. The vet's red car is in a bay at the post office, two of the
  car park's cars are in their bays, three are new (at the end of the list), and a tree, a shrub, three street lights and next door's fence are off the new paving. The vet's wheelie bins (`yards.bin`) are round the back.
- **The low white wall in front of the vet** (`MOO_LITE`, 111 Beaudesert Road) is out here now too. Ash had taken it out in the game.
- **The loading picture** was taken again: see "The loading screens".
- **Go to** puts you where you can see each of the three (`jumpAt` on the shop in `MOO_FRONTS`: x, z, yaw, pitch). Straight across the road, as for the other shops, there's a tree in front of the vet and the sign's pole in front of
  the post office.
- **The hours on every door plate** have a gap between the day and the time (`doorPart`): the longest ones ran together.
- **Thin pipes, rails and bare limbs are drawn with `K.plain`.** `tri` makes up the colour of a face that looks down, and on a sloping one, or inside a pipe's open end, that came out lavender.
- **Hey Moorooka's street picture** (`moorooka-ai/scene/shoot.cjs`) wasn't taken again: its camera stands by this corner, so the new trees and pole will be in it, and the page sits its jokes on the sign by hand.
- **How much it draws:** over 10 views from the vet to Moorooka Central, 567 things to draw before and 570 now, 2.15 million triangles before and 2.19 million now, and 5 MB more of pictures. The town opens in the same time.
- **Its back, and the car park beside it** (`moorooka-vet-back.mjs`, 25 December 2026, in place of a guess and of the survey's box at 107). From Street View on Durack Street: three spots in October 2024 and one in April 2024.
  Nothing newer has been taken there, and Ash said "Yes if nothing better" to using it. Beaudesert Road's, September 2026, show the same building over the roofs. The deck, its sails and the long roof are off Google's picture from
  straight above, marked 2026. Each camera was placed against what was measured already, then most corners came from two of them: the vet's back, the green room, the lane and the stair are good to about 0.15 m, the childcare centre's far
  parts to 0.3 to 0.5. `x`, `o` and `y` are the vet's own numbers.
- **The car park is under the childcare centre (107), not beside it.** The model had a plain white box standing on the ground right where it is. You walk or drive in off Durack Street, past the garage, round the columns and back along the
  vet's red base to the lane's end. The court at (-279, -473) is next door's.
- **Its floor** is `concrete(x, o)`: level by the vet, as measured, then falling 4.7 cm a metre to the west, where the town's street is about 0.35 m lower than the real one (the real floor falls about 3). What's drawn and where you stand
  both ask it. `up` lifts it just clear of whichever ground is showing.
- **The view from behind a car stays under the building, and out of its rooms.** It rides 3 m up and 8 m back, and there's 2.2 m under there, so it came out through the deck, or into the garage. A piece can give back `lid(x, z, car)`: how
  high the view can be at a spot, -Infinity where it can't be at all, or null. `underRoof` in `app.html` asks, only for the view from behind a car.
- **107's two shopfronts on Beaudesert Road are the model's own guess, drawn again just as they were** (`front`, on the survey's outline), as the box went. So is the fence between it and the vet, but it stops at the car park now.
- **The view the town opens on is to stay as it is,** so two things that are really there are left out: the timber power pole by the kerb at -9.35, -18 and the street tree at -9.95, -30 (the vet's numbers). Both would show to the left of
  the joke sign. For the same reason the tall shrubs in the car park's garden stand 0.6 to 0.8 m further from the street than they do.
- **On High a round tree stands in front of the bins:** the survey's tree 10481, at (-245.75, -460). It isn't in the pictures (the vet's clipped bush is there), and Medium, which most phones get, doesn't draw it. It's left because it shows in the view the
  town opens on, on a computer. To take it out, add `[-245.75, -460]` to `T.hideTrees` in `install` and hand the list to `m.setRemoved`: every other tree keeps its shape. `ownTree` would change them, as a tree's shape goes by its place in
  the list.
- **The strip still takes the random numbers its old back used** (the two short loops at the end of `vetHouse`), so every tile and plant drawn after it is where it was. Leave them.
- **Guesses:** how the bays go beyond the two rows you can see from the street, every column but the first, the last pier, the far walls and the door and window in them, the inside of the garage, the windows round the wing's back, and how it
  all looks from the neighbours' side. The four small signs on the vet's red base and the notices on the two thin walls can't be read in the pictures, so they have no words.
- **The kerb** across the driveway is its own (`ownKerb`), low from -46.5 to -35.45. The model's starts again at -46.5 and slopes up by itself. `town.json` still has the old vet's driveway at (-254, -453.3), which isn't there now: a whole
  kerb is drawn over it, 12 mm proud, until `kerb_drops.py --write` is run, which takes it out.
- Test: `tools/test-inverloch-moorooka-vet-back.mjs` (a car fits in and out, its view stays out of the walls, the floor has no steps, nothing shares a spot).

## Moorooka: 218 to Bracken Street, both sides (24 December 2026)

The last 110 m of the 400 Ash asked for (above, "Beaudesert Road's shops, up close"): 218, the flats at 222, 226, 230 and 232 on the east side, the five houses between Hansen and Dora Streets on the west, the bus shelter, and
the garden down the middle past the big fig. It was the survey's plain boxes and round trees. It's all in `moorooka-bracken.mjs`, one of `MOO_PIECES`, drawn with the same kit as the shops (`KIT`, `moorooka-strip.mjs`).

- **What it's from:** Street View, September 2026: fourteen pictures from the lanes on the east side, each camera placed against the survey first. The corners, eaves and ridges of 226, 230 and 232, and the trees, poles and gates,
  are each where the same thing is in two or three pictures, which agree to a few centimetres. The west side's own lanes were last pictured in October 2024, so it was drawn from across the road,
  with its houses on the survey's own outlines (218 and 222 are too).
- **What that showed:** for a house, the survey's outline is the edge of the *roof*. The walls stand 1.2 to 1.8 m inside it.
- **The model's road is 2 m wider on the west than the real one,** so that side's fences, trees and shelter stand 2.3 m further back than they measure, and the footpath keeps its real width.
- **Guesses:** 218 past its gable, the backs of the houses, and some of their side windows.
- **Two ways to measure:** `s` is metres down the road from the Breeze's end and `o` metres east of the middle of the southbound side (`SO`). Each house has its own line as well (`H222`, `WC` and so on), as the shops do.
- **It starts at the Breeze's gate** (`GATE`), where the model's own footpath stopped 11 m short of the new one, and goes round into Bracken, Dora and Hansen Streets (`bands`, from stations across each corner). `floor` stands you on all
  of it and up the drives, and `walls` has the houses, fences, trunks and poles. Move them together.
- **`town.json`: moved or added, never deleted.** Six cars are new at the end of the list, one that stood on Hansen Street's corner is in a drive, and the fence beside 222's drive has no length, as the real one's drawn here.
- **Ten front fences** in `MOO_LITE` have `strip: true`, so their old panels aren't drawn over these.
- **Each house's walls are painted only as fine as they need to be** (`fine`, 22 to 36 dots to the metre). The first go was finer all over and weighed twice as much.
- **How much it draws:** over 10 views along it, 463 things to draw before and 466 now, 2.12 million triangles before and 2.15 million now. On a phone, 200 MB of pictures before and 208 MB now.

## Inverloch: the industrial estate (24 December 2026)

Ash, with a picture from Sky view: "Add a bit more detail to this area of Inverloch without adding too much load time or lag. Look for businesses, and other key things". Cashin, Bear, McIntosh and Dixon Streets,
south of Wonthaggi Road. It was bare pale ground, with the model's own two-storey blocks and little houses standing in for the sheds, and only Mitre 10, Bluette on Bear, the SES and the post office to find.

- **`inverloch-estate.mjs`** has it all: about 45 iron sheds with roller doors and shopfronts, self storage, Donmix's silos and mixers, the garden supply bays, boats and trailers, the coffee van and mini golf, the car
  wash, the phone tower, fences, power poles, trees, 24 parked cars you can drive, and grass, asphalt, concrete and gravel under it. Everything's laid out on
  the streets' own grid: u, metres east of the middle of Cashin Street, and v, metres south of its corner with Wonthaggi Road.
- **Mitre 10, Gas & Hire, its trailers and the coffee van** moved to `inverloch-mitre10.mjs` on 27 December 2026, from Rod's photos: see "Inverloch: Mitre 10, its yard, and Gas & Hire", at the end. `PAINT` leaves their ground alone (`"."`).
- **Where it's from:** the sheds stand on OpenStreetMap's outlines and Microsoft's footprints, already in `town.json`; six that neither has are placed by eye (`EYE`, and
  Inverloch Self Storage). How they look is drawn by hand after looking at
  Street View, October 2025 ([Bear Street north](https://www.google.com/maps/@?api=1&map_action=pano&pano=Yp7d7tbWgwFpRe-4mxpQhw), [Bluette](https://www.google.com/maps/@?api=1&map_action=pano&pano=MQEEixdtmVTGHQ6HbuzJlA), [Bear Street south](https://www.google.com/maps/@?api=1&map_action=pano&pano=zLmAO1BqvJLYcyl2wW4GmQ),
  [Mitre 10](https://www.google.com/maps/@?api=1&map_action=pano&pano=hMZ0QzLWVB5OEEvV2za0GA), [Cashin Street](https://www.google.com/maps/@?api=1&map_action=pano&pano=brRmp8x6d-kolbjAN6zrnw)). Nothing's traced or copied, and the names are in plain lettering, not logos. **Guesses:** heights to about a metre, what's round the
  back, what's in the yards, and which cars are there.
- **25 more businesses to tap** (`inverloch-shops.mjs`, so the GPS finds them too), each checked on 24 December 2026 against its own site or a local directory. Hours and phone numbers only seen on Google were left out,
  and so were businesses only seen there.
- **Kept light:** ten pieces to draw however many sheds there are, with one small ribbed picture for all the iron and one for all the signs. Nothing loads after the town opens, and nothing listens or changes as you walk.
- **Driveways:** the last metre, from the kerb's back edge to the road, is in plain colours and isn't `wetAsphalt`. If it is, `inverloch-kerbs.mjs` takes it for road and runs the kerb across it instead of dropping it.
- **The buildings it replaces** (`OLD`) are left out by name (`gone`), so the model still counts them. Each shed's outline in `clearings` has a slit up to the old one's middle: cleared by outline, they'd drop out of
  the sequence the model colours its roofs from, and every roof in town after them would change colour. The test checks it.
- **The far-off ground pictures** (`ground.webp`, `ground-2k.webp`) had the estate pale all over, which showed from Sky view and along the kerbs' banks. `tools/ground/inverloch/estate.py` paints the same plan on them
  (`PAINT`), and grass on the pale strip on the houses' side of Cashin Street. Give it the pictures as they were before, and put the `?v=` it prints in `app.html`.

Tests: `tools/test-inverloch-estate.mjs` (sheds, trees and cars off the streets and out of each other, and how much there is to draw). The numbers from before and after are on the pull request. Not tried on a phone.

## Inverloch: the Post Office corner (24 December 2026)

Ash, with fifteen photos he took there at lunchtime the same day: "Add this", "To Inverloch". They show the Post Office at 68 Dixon Street (ten), Inverloch Bikes at 54 Cashin Street (four) and L.A. Auto Service at 66
Dixon Street (one). The industrial estate had them as three plain sheds.

- **`inverloch-post-office.mjs`** draws the three, on the estate's grid (u, v). In `inverloch-estate.mjs` they're marked `own: true`: it still clears the ground, lays the asphalt, grass, gravel and drive (`PAINT`, and `SLANTS` for
  what isn't square to the streets) and parks the cars, but leaves the buildings to this.
- **Sizes are measured, not guessed.** Each photo carries where the phone was and which way it faced. Corners picked in the photos were solved together for the camera spots and the buildings' sizes, and the solved spots
  matched the phone's own to about half a metre (0.7 m at worst), which gave the scale. The Post Office comes out 11.6 by 14.3 m, 4.7 m to the gutter, with a 2.3 m verandah; the bike shop is 6.2 m across. The same sums straightened
  each wall into a picture you can read metres off, so every window, sign, post box and post is where it is in the photos.
- **Where they stand.** The mapped outlines are up to 4 m out from each other here. The Post Office is within half a metre of Microsoft's; L.A. Auto is 2.6 m further east than its own, most of the way to where the photos put it, to
  leave room for the yard and fence between them. The road wasn't moved: it's about 3 m nearer the hedge than in life, so the lawn along Cashin Street is narrower.
- **Heights.** The land falls 0.9 m across the Post Office's block in the model. The asphalt outside its door is built up to meet the slab (`apron`), and stops where it meets the ground, so the estate lays nothing under it
  (`"."` in `PAINT`). `floorAt` tells the walker about it, the slab at the door, the path under the verandah and the step under the post boxes (through `T.deckAt`). `FLOOR` and `VERANDAH` are the model's own heights: look at them
  again if its land ever changes there.
- **What isn't theirs:** Australia Post's badge is a plain envelope and the bike shop's a plain bicycle, and the posters are made up. L.A. Auto's doors had only the colours of their painting until 26 December 2026; the painting is in `inverloch-la-auto.mjs` now (see the end). No number plates,
  and nobody who was walking past. None of the photos is in the repo.
- **Guesses:** the backs, L.A. Auto's far side, and what's in the yard behind the white fence (the orange digger is in the photos, but just where it stands isn't measured).
- **Kept light:** three pieces to draw and about 7,400 triangles, with one 1024 px picture (768 on a phone) for every sign, window, brick and leaf. Nothing loads after the town opens, and nothing listens or changes as you walk.
- **Ceilings:** the town's light from below is green, so a white ceiling came out olive. `ceil` gives them the normals of a wall instead.
- The postie stands by the door now, and there's a card for Inverloch Bikes (its phone and website from Visit Bass Coast, which gives no hours).

Tests: `tools/test-inverloch-post-office.mjs`. The flicker check round all three says "nothing flickers". Walked round and opened at desktop and phone size in a browser; not tried on a phone.

## Inverloch: Andy the mechanic (25 December 2026)

Ash: "Add Andy the mechanic a vendor out the front of the mechanic near the post office. Give him the car upgrades from moorooka".

- **Where:** `T.invMechanic` in `app.html`, beside `T.invPostie`: out the front of L.A. Auto Service, 66 Dixon Street, on the gravel between its parked cars and the street. He's 8 m in from the street's edge, so nobody driving past
  sets him talking, and over 6 m from the parked cars, so Get in the car doesn't come up while you're with him (on a phone it sat on the edge of his card).
- **What he does:** he's Moorooka's mechanic by another name. `townLocals` takes him from `MOO_LOCALS` (`mech`), so the five upgrades are the same list (`CAR_UPS`), one at a time, and a change to it is a change for both.
- **What he says first** (Ash, the same morning: "Make this better, talk about Andy the real mechanic here, then offer to upgrade your car"): `T.invWorkshop`, then the offer, and the five upgrades only once you say yes. It holds only what
  the business lists about itself (name, address, trade and the number on its shop card). Nothing's been made up about the man: anything more comes from Ash or Andy.
- **Your pick is kept on the device** (`an3d-perks`, `car`), so it's on your car in either town at the same address. A town with an address of its own (inverloch.prime3d.au) keeps its own.
- **In a car:** pull up beside him, as in Moorooka. Rescue 31 and the fire truck count as cars too, as the upgrades work on them.
- **`lift`** on a local is how far what's laid where they stand is over the land: his gravel is 9 cm.
- **Kept light:** one more person, three small pieces, drawn only within 260 m. Nothing more loads, and nothing new listens.

Tests: `tools/test-inverloch-andy.mjs`. Tried on foot and in a car, Rescue 31 and the fire truck, in a browser at desktop and phone size; not on a phone.

## The postie's letter card, and no photo button (25 December 2026)

- **The letter card** (Ash, a picture of it on his iPhone: "Fix"): Send it and Close sat over the bottom half of the letter. The card (`.bs-letter`) runs down to just above the sticks now, as the mechanic's list does, and only the ×
  closes it. In every town, and the beta.
- **A local's name tag hides while their card is open**, as the card says who's talking and the tag slid under the buttons at the top.
- **Save antialiased photo is gone** from Settings > Ultra effects (Ash: "Remove save anti photo"). The model's `captureStill` is still in the bundle, with nothing calling it.

## The locals stand on the paving, in their own clothes (25 December 2026)

Ash, told that Inverloch's postie stood in the asphalt with his face to the wall, and that Shirley should have a grey bun: "Yes fix those things".

- **On the paving, not in it.** The locals (`townLocals`) stood at the height of the land under them, whatever had been laid on it since: Inverloch's postie 17 cm down in the Post Office's asphalt, Moorooka's pharmacist 30 cm down in
  the chemist's row's paving, Logan's postie 25 cm down in the council's lawn, and the Mayor beside him (`townMayor`). They stand on whatever you'd stand on there now (`T.footY`, as the people walking about do), so paving laid later lifts
  them with it. Paving that's only drawn, and `T.footY` doesn't know about, still needs `lift` on the local, as Andy's gravel does.
- **`yaw` is the way someone looks:** `Math.atan2(dx, dz)` towards what they face. Inverloch's postie had a parked car's 3.01, so he faced the wall till you were 14 m off, when they all turn to you.
- **Their own hair and clothes.** `look` in `MOO_LOCALS` is what they wear ("top.hair.colour"), but in `townLocals` it's also the way they're facing, and that was written over it. It's kept as `wear` now. Made in Africa, A La Mode
  Hair, Shirley, Amina, Billy Thorpe, Tom Price and Chris Wallin had never shown theirs.
- **Measuring feet:** stand by them first. From across town Moorooka's ground is drawn coarser, and Chris Wallin looked 34 cm down in it when he wasn't.

Tests: `tools/test-inverloch-locals.mjs`.

## Moorooka: one town at a time on a phone (24 December 2026)

Ash: "Moorooka just crashed for me during a race". His home-screen app went silent about 13 minutes in, without the note it sends when it's closed or put away, so the phone ended the page. The crash note only
watches the first minute, so there's no note of it. Running out of memory is what fits; it isn't proven. Weighed on WebKit (Safari's engine, on Linux, the page's own memory, a race with a slow spell in it):

| the most it reached | before | now |
|---|---|---|
| standing in the town | 1.88 GB | 1.74 GB |
| racing | 2.75 GB | 1.93 GB |
| the slow spell and after it | 3.37 GB | 2.01 GB |

- **Old towns weren't let go on an iPhone.** A town opens on its light model and swaps to the sharper one. Safari keeps a 3D canvas alive while it has a `webglcontextlost` listener, and keeps a ResizeObserver's
  function while anything holds the observer; both held the whole model (`tools/memory/let_go.py`, Moorooka's and Logan's bundles; run it again after a rebuild). In the app: number 6 kept `m.groundAt` (the pair's
  functions now find the town showing when they're called), the people on the footpaths kept the old footpath network, and anything added during a swap went only into the old town, so it was missing from the new one too.
- **Auto never builds a second town mid-game in Moorooka on a phone** (`mooPhone`, `shade` in `townModelPair`). Down from Medium, it stops drawing the shadows (a third fewer draws, nothing built, loaded or
  compiled); up again, it draws them. Any other step waits for the next visit, as in Logan, and Settings offers to reopen the town for one.
- **Test memory on WebKit, not only Chrome:** Chrome lets go of all of this but two, so it looked fine there.

## Inverloch: Rod's list (24 December 2026)

Rod walked round the middle of town with his phone and sent a list of fifteen places with "things I noticed were wrong in the current model", and photos of ten of them. Ash: "Look for things that aren't rendered properly in
Inverloch yet and add them". They were built from those photos, worst first. None of the photos is in the repo.

- **`inverloch-rods-list.mjs`** adds them all together, each from a file of its own, built with **`inverloch-kit.mjs`** (walls with real openings, gable roofs, signs, fences, planting, ground), which stands on `west-kit.mjs`.
  So far: the Uniting Church (`inverloch-church.mjs`), the lane beside Serious Surf Stuff with the back of The Nest and its car park (`inverloch-lane.mjs`), Inlet Fish & Chips with the empty block (`inverloch-inlet.mjs`), the front of the primary school with its
  car park (`inverloch-school.mjs`), the BP (`inverloch-bp.mjs`), the bowls club (`inverloch-bowls.mjs`), the yacht club (`inverloch-yacht.mjs`), the scout hall
  (`inverloch-scouts.mjs`), the back of the fire station with what's either side of its drive (`inverloch-cfa.mjs`), the front of the arcade's building, all seven shops of it
  (`inverloch-arcade-front.mjs`; the inside is `inverloch-arcade.mjs`, under "inside the arcade" above), the netball courts and pavilion (`inverloch-netball.mjs`, under "the netball pavilion, and the courts" above), and the skate park's corner and front
  (`inverloch-skate-corner.mjs`, with the skate park above). **That's every place he sent photos of.** No photos came that day for the Thirsty Camel (two did later: below), the childcare centre, Bear Street, or the motel, Warrawee and the RSL's front. Those came on 25 December 2026: the childcare centre, the cafe's side, the RSL, behind the Warrawee and Bear Street are in (below).
- **Sizes are measured.** Corners picked in two or three photos of a place were solved together for where the phone was, which way it pointed and how big the building is. They agree to 2 to 4 px in 1600. The phone's own compass was up to 30 degrees
  out and its GPS a few metres, so neither was trusted alone. Heights here are true, though the town's hills are drawn half as high again.
- **What the photos moved.** The Nest was drawn 15.1 m wide and turned, which left under 2 m of lane beside it: it's 12.9 m, square to its neighbours (its front too, since 27 December), and the lane is 4.6 (`FRONTS.nest` in `inverloch-williams.mjs`, with an open bay under its back). Inlet's front is
  3 m back from the street, so its outline in `town.json` was set back too, and `tools/inverloch/road-lines.mjs` and `kerbs.py` were run again (nothing moved but the stamp).
- **Colours are the photos' own.** `paint` works the town's midday light back out of them. A wall gets about a fifth of the light the ground does and the picture's tone curve darkens it again, so a hex read off a photo comes out far too dark if it's
  used plainly. Undersides are lit as walls (`under`), or the light off the grass turns them green.
- **What's ours, not theirs:** the mural is our own drawing of the same things (a wreck, a reef, a sunset, a surfer), Inlet's and the surf shop's signs are in plain lettering, there are no brands' badges, no number plates and nobody who was walking past.
- **The primary school:** two dark block buildings on the outlines the town had, the yellow front folded in plan (`FOLDS`), and two ramps you can walk up (`K.floor`), cut into sloping land. Its car park (`Primary school` in `tools/inverloch/lots.py`) is 22 m of gravel by
  the building. The asphalt one there ran on another 20 m behind the police station, past a fence, where the photos have trees: OpenStreetMap's outline does that. `spare` in `lots.py` keeps the cars in every other car park as they were.
  Its name runs round two bends of one wall. The first go had a step in the wall that split it INVERLO / CH PRIMARY, and the second was three pictures, each in its own shade of steel off the photo, with the C and the Y folded round the
  bends (Ash, 25 December 2026: "Messy and inconsistent"). Now the letters are flat shapes (`LETTERS`: strokes, 380 triangles in all), one steel, `spread` evenly so the C still sits on the first bend and the Y on the second, each flat across its
  corner. The real ones look blue at one end and grey at the other because they're mirroring the sky: don't bring that back. The wall is mitred (`face`), not five boxes end to end. The white wall behind it is 12 cm lower than the photo has it,
  so no strip of it shows over the name, and the pine's leaves start above it.
- **The BP:** the model had made up a petrol station at the same corner (`b3` in its code: a canopy turned the wrong way, and pumps). `globalThis.anOwnServo` leaves it out, a change to the built model by hand like `anOwnRamp` (`?v=43`). The clearing carries `roads: true`,
  so the asphalt lanes through the forecourt go as well. The concrete slopes up to the two streets (`slope`), and the kerbs' own module lays the kerb flat across each way in once it finds paving there. The ground picture's grass and concrete follow the new outline
  (`YARD` in `tools/ground/inverloch/reserve_lawn.py`), and the footpath in `invCentreFootpaths` goes round the garden. The five cars are in `lots.py`, as car parks with nothing laid.
- **The bowls club:** the model had made up white lines on the grass here (`An("bowls")` in its code), beside a grey box on OpenStreetMap's outline. `globalThis.anOwnBowls` leaves the lines out (the built model by hand again, `?v=44`) and `gone` the box. It's all on one
  level in the photos, 27 cm down to the greens, so the land under it had to be flat: `tools/inverloch/club_land.py` sets those heights in `height.png` (the yacht club's yard too, where a hump ran through a boat rack). Run it again after `yacht_club.py`. The paving is
  the town's concrete toned to each path's colour (`K.pave`, at heights of its own, not laid on the land), and the smooth painted walls are `"plain"` in `F.wall`. Lined up with each other, the photos made it 3.5% smaller than the map and the phone's GPS do, so lengths
  on the ground are that much longer (`S`).
- **The yacht club:** eleven photos solved together, and set on the map by the phone's GPS and Ash's satellite picture, which agree to a metre or two. OpenStreetMap's sandy track from the car park ran 2 to 3 m too far north and came out at the wrong end of the
  bollards, so it was moved in `town.json` to where he stood on it, and `kerbs.py` run again. (That also laid the kerb flat across the BP's ways in, which the last run was too early for.) `lots.py` opens the car park there and to the drive: one bay fewer.
  `K.twigs` puts leafy sprays round a lump of scrub, two triangles each, or it looks like a boulder. `dry` and `sand` are the town's grass and gravel, toned.
- **The scout hall, Reilly Street:** eleven photos solved together (2 px), set on OpenStreetMap's outline. Raven's Hall is 13.9 by 14.9 m with 1.7 m eaves down both sides, and the older hall behind it is 5.8 by 16.9. The container deposit machine carries its words but
  no logos. A travelling carnival was on the reserve that week: its trucks, temporary fence, container and ferris wheel are left out. (Its street fence, what grows round it and its south end are off later photos: "the scout hall's corner", further down.)
- **The back of the fire station, Bolding Place:** seven photos solved together (2 px), in the measure `inverloch-abeckett-top.mjs` uses for the front (`at`, `uv`, and `floor28`, the bays' floor, come from there, so keep the `?v=` in its import the same as `app.html`'s).
  That file still draws the front, the open bay and the roof, which falls to the back now so the wall comes out as high as it is in the photos. Its own guesses at the tower, a shed and the back walls are gone. The drive was a car park of thirteen bays in `lots.py` ("RSL"),
  asphalt with kerbs and parked cars: it's the brigade's, concrete, and empty. `S(u, v)` is its surface: level at the three doors, falling with the land to the street, and up to a metre over the RSL's side of the fence, where the hill drops away faster than it does in life.
- **The RSL and the brick units** beside the drive were the town's plain boxes. They're drawn from what shows over the fences in the same photos.
- **The arcade's building, A'Beckett Street:** thirty-one of Rod's photos, twenty inside and eleven along the front (25 December 2026). Its walls are measured by their own brick courses (86 mm) and the block wall by its 20 cm blocks. The shopfronts step in and out by up to 4.5 m, so
  the block's outline in `INV_TOWN` was drawn again behind them, and `app.html` has no fronts or verandah of its own there any more: if `inverloch-arcade-front.mjs` doesn't load you see plain brick. Those are drawn as the town opens, before any of these files are in, so a
  switch can't turn them off. The seven shops came out 52 m long and the map has 49 between Reilly Street and the empty block, so what's west of the arcade is a tenth narrower than life (`X`). The kerb in the town is a metre nearer the
  shops than the real one, so the verandah is 2.5 m deep at its narrowest, not 3.3. TerryWhite's doors are set back under the corner, so Reilly Street's wall and its noticeboard end 2.8 m further up. Zen Nails Design stands where the town had a general store
  (a guess from Street View). The pharmacy's posters are our own, phone numbers are left off, and the front doors stand open.
- **The beach end of the car park by the Bowls Club, 22 The Esplanade** (`inverloch-beach-park.mjs`, 25 December 2026, with three photos Rod took the day before). OpenStreetMap's outline for the car park takes in the sandy
  gravel past the last bays, so it had been asphalt right to the bank, with a garden bed that isn't there and nothing past it but grass. `lots.py` now stops the asphalt 4.4 m short, with a row of bays along it.
  - *Measured:* two photos were taken along the painted line between the two rows of bays, which gives where they stood and faced; the third is of the gap, and its bin, post and sign were matched with theirs. How far the asphalt stops
    short is the least sure of it (about a metre), as the ground rises a little there and the town's land doesn't.
- **Bear Street** (`inverloch-bear-street.mjs`, 25 December 2026, with thirty-five photos Rod took the day before). The sheds were the estate's (`inverloch-estate.mjs`), off Street View from October, and
  Bluette and the SES's shed were each a function in `app.html`: those two are gone from it, and the estate now leaves four sheds (`own`) and `STORE` to this file. The ground, fences, boats and parked cars stay the estate's.
  - *Measured:* twenty-one photos lined up with the outlines in `town.json` in three goes, 1 to 5 px out in 1600. The marine, the gym and the warehouse were too long or too plain for that and were read off photos taken square on.
  - *What was wrong:* Bluette stood 3 degrees off the street with no garden, fence or bays; number 15 had its doors along the back instead of McIntosh Street; number 19 was 4 m too long with no corner cut off;
    the SES's shed had a lean-to and upstairs windows it doesn't have; the marine had three palms and a tall sign out the front that aren't there.
  - *Number 19 steps down to the west* with the town's land, in eight pieces (`STEPS`); its real steps are about the same size. Number 15 keeps one roof and its doors step down instead.
  - *Not ours to copy:* the painted fence at Bluette is a pattern of our own in its colours. The gym's and warehouse's walls are fronts over the model's own buildings.
- **Behind the motel and the Warrawee Club, and the food truck court next door** (`inverloch-warrawee.mjs`, 25 December 2026, with nineteen photos Rod took the day before).
  - *Lined up* in two lots, seven photos of the back and nine of the court, 1 to 2 px out. The fire station's tower came out within 6 cm of where it stands from the court's.
  - *The front half stays in `inverloch-abeckett-top.mjs`*, which has let go of the club's hall (it was iron, and it's brick), the tanks and the vans. The motel's row has a hip at the Bolding Place end.
  - *The green shed* was one of the made-up houses. The car park round it was `lots.py`'s: it's laid here now, with only its cars there, and its two strips are out of `seams.json`.
  - *The kebab van* was side on to the street. It's end on, 2.25 by 6.5 m, with a hatch in the end and one down the side.
  - *Not theirs:* the boards' pictures and menus are our own, with no prices or phone numbers. Shop names are in plain lettering.
  - *Guesses:* the club's roofs from above, what's left of the mini golf behind the wire, and the inside of the court's cabins.
- **The RSL, 15 Bolding Place** (`inverloch-rsl.mjs`, 25 December 2026, with twelve photos Rod took the day before). It had been drawn from what shows over the fire station's fence (in `inverloch-cfa.mjs`, which has let go of it): 0.8 m too narrow, with no front.
  - *Lined up:* nine of the photos together, about 1.5 px out, and the fire station's tower came out where its own photos had put it. `at(u, v)` is the fire station's: metres east and north.
  - *The car park* was `lots.py`'s, from OpenStreetMap's outline. It's laid here now, with only its cars in `lots.py`. **If you take a car park out, take its strip out of `tools/inverloch/seams.json` too** and run `kerbs.py`: the old one left a dark slab across the way out.
  - *The motel's back block* (`MOTEL.mid` in `inverloch-abeckett-top.mjs`) stood 3.4 m over the back fence, on the last three bays. The photo has it behind a block wall with a fence on it, so it stops at 35.6 now.
  - *Not theirs:* the RSL's badge is a plain shield with a poppy here, and the four services' badges on the silver planter are an anchor, a sun, wings and a star. The camera, the lock boxes and the alarm aren't drawn.
  - *Guesses:* the hall's south end, the yard behind it, and how the ramp turns at the top.
- **The childcare centre and the side of Cafe Al Mare, Williams Street** (`inverloch-childcare.mjs`, `inverloch-almare.mjs`, 25 December 2026, with 13 photos Rod took the day before. They aren't in the repo). Ash: "Dad just sent me two things in WhatsApp. Build plz".
  - *Lined up:* the childcare centre's photos agree to about 1 px, on OpenStreetMap's outline. The cafe's agree to about 3, and the depth of the block building behind it is partly a guess. `at(a, b)` is metres west along the centre and metres south of its porch.
  - *The cafe was 7 m too far back.* It stands on the footpath, in line with the centre's fence, so `FRONTS.cafe` in `inverloch-williams.mjs` moved, and the footpath with it (`west` in `invCentreFootpaths`). The three bays and the apron drawn there are one driveway now.
  - *The people:* only the walks along that footpath were laid again, by hand, with one more up the path to the centre's gate. Running `inverloch_walks.py` over the whole town moves walks all over it, and leaves the arcade with nothing for `arcade_line.mjs` to join.
  - *Not theirs:* the hands and signs are our own drawing. Notices, cameras, locks, number plates and people are left out, and so is what the rooms are like inside. The salmon coloured house over the back fence only shows in part, so its other sides are made up.
  - *Its six parked cars* are in `lots.py`, as at the BP.
- **The Thirsty Camel, 1A A'Beckett Street** (`inverloch-bottle-shop.mjs`, 25 December 2026, with Ash's two photos of the day before, from across the street): the bottle shop, its drive-through, Barry Plant, the butcher, and the west end of the Esplanade
  Hotel with its chimney and outside stairs. 26 corners seen in both photos, solved together (2 px), sized by the painted brick's courses. The row and the drive measure 29.7 m where the map has 25.8, so the shop and the drive are drawn a tenth narrower than life
  and the other two a sixth. Heights and depths are true ones.
  - **The model has the pub and this row as one building** (9 in `town.json`), which filled the drive in. `outline` gives it a new outline as it's built, without the row and with the drive open: `globalThis.anOutline`, a change to the built model by hand (`anOutline1`, `?v=47`; put
    it back if the model's rebuilt). `town.json` is as it was, and the old outline is still run through first, or every roof after it would change colour. If the file doesn't load you get the old plain building.
  - **In `app.html`:** the flat fronts are out of `townModelExtras`, the pub's roof ends in a wall with a small hip over it, there's no parking bay across the drive (`bayRun`), and the kerb drops there (`shopDrive`).
    Each old front also has a strip half a metre deep that stops you walking right up to the glass (cars go through it). The one here was left across the drive's mouth for a day, a wall you couldn't see (Ash, 26 December 2026: "Fix
    invisible wall stopping me walking into thirsty camel drive thru"); it's only in front of the shop now. The other 25 were checked and each has a front you can see behind it. If you open up a front, cut its strip as well.
  - **Guesses:** the yard behind (concrete to the slatted fence, how far it goes behind the shops), the backs and roofs, what's on the shelves, and Barry Plant's and the butcher's windows, which one photo shows at an angle.
  - **Left out or our own:** the camel, the agents' badge, beer brands and prices (the posters are made up), the cameras, number plates and the people.
- **Beach Box Cafe, 6A Ramsey Boulevard** (`inverloch-beach-box.mjs`, 26 December 2026. Ash: "Redo beach cafe in Inverloch", "Beach box cafe"): the cafe, the art gallery that shares its roof (6B), the older house behind, the lane, and MK Thai's end wall. It was
  a plain grey box with a made-up green verandah, on the gallery's half.
  - *What it's from:* Google Street View of October 2025, looked at and drawn by hand (no picture of anyone's is in here), and the state's aerial photo. Four spots along the street were lined up with each other: posts, rails, gable, arches and umbrellas agree to about
    10 cm. Pictures customers took of the deck in 2024 and before are past the two years Ash allows, so they weren't used.
  - *Where it is:* `at(s, o)` is metres along its front from the lane, and out to the street; `hall(d, b)` is metres from the hall's ridge, which isn't square to the street. The street's shops stand about 2 m further south in the model than in life, so this goes with them.
  - *The pavers* go down after the town's footpath and sit on it: `T.beachBoxPaving`, which `invCentreFootpaths` in `app.html` calls. If the file doesn't load you get the old green verandah and forecourt (`anOwnBeachBox`).
  - *Its own leaves:* the gums' are pictures of hanging leaves (`drape`), two triangles each, round a small lump. They read as gums where lumps by themselves looked like broccoli.
  - *The people* walk between the deck and the tables now: four lines of `inverloch-walks.json` laid again by hand, then `inverloch_steps.js`.
  - *Guesses:* what's on the deck past the blinds, the back of the house, and the yard behind the shops. No sign with the cafe's name shows from the street, so it's on a plain board; the gallery's name can't be read past the tree, so its sign says ART.
- **Inverloch Cabins, 18 Williams Street** (`inverloch-cabins.mjs`, 26 December 2026. Ash: "Add the missing businesses on Williams street"): the front building with its gable, the navy sign on a balcony held up on two posts, the canopy over the drive with ACCOMMODATION on it and
  another balcony on top, the garages, the blue sign on the lawn, the pavers, the palings each side and the old bottlebrush by the kerb. It was a gold box with no name. The four cabins down the back are still `invWilliamsCabins` in `app.html`, which leaves its own front
  out when this loads.
  - *What it's from:* Google Street View of October 2025, looked at and drawn by hand (no picture of anyone's is in here), and the state's aerial photo. Five views from three spots were lined up with each other and agree to about 10 cm along the wall. Heights are off one spot: seen from the
    other they're half a metre different, as the street climbs 6% here in the model and about half that in life. So the south end of it stands .5 m higher off its lawn than it should.
  - *Where it is:* `at(u, o)` is metres along the front from its north end, and out to the street. **The town's footpath runs 1.6 m nearer the buildings than the real one here** (2 to 3 m further up the block), so the lawn is narrower and the sign and the parking are nearer the wall.
  - *The bottlebrush* is hung with the Beach Box Cafe's gum leaves (`beachBox.drape`), so if that drawing goes, this place won't build. A test says so. The model's power pole stands 2 m from it. In life the pole's on the far side of the drive.
  - *Guesses:* the back and the far end, how far back the garages go, and what's on the balcony. The pillar with 20 on it is next door's, whose blue townhouses the model still has as a plain house.
- **An outline from a place (`outline`) is in metres, and the model's are in tenths of one.** The pub's went over as it was from 25 December, so the building behind Ramsey Boulevard's shops was a tenth of its size and stood in the inlet: grass where their
  roof should be, and nothing to stop you walking through a shopfront. `app.html` multiplies it by ten now (26 December 2026), and a test holds it to that.
- **Gates that are shut in the photos** (one at the bowls club, two at the yacht club) have a leaf standing open, so you can walk in.
- **Guesses:** the scout hall's west side, which one photo shows over the carnival's trucks (a box on the wall, solar panels and hot water tubes on the roof are there, their sizes are rough); the RSL's street side and the units' far sides; the back of the bowls club and what's in its shed, the sponsors' names on its boards (made up on purpose) and its round sign (our own); inside the yacht club, behind its boat racks, and which boat is where on them; the back of the BP's shop, the far sides of the school,
  the church's south side and what's behind its hall, how deep The Nest is (its side wall may be 5 to 8 m shorter than drawn, with the front further back), what's inside, and the mural's far half, where the photos are at a sharp angle.
- **Clearings** (`clear`): the model leaves out what it scatters inside a ring, but the ring mustn't hold the middle of any building, or every roof after that one changes colour. So it's cut in two, with a slit through that middle.
- **Kept light:** twenty-three pieces to draw however many places there are (136,000 triangles for these thirteen, about 6% of what the town draws, and 118,000 on a phone, which has fewer leaves), a draw for each pattern (brick, block, ribbed iron, leaves), one for every sign, and one for each kind of ground. Nothing loads after the town opens, and nothing listens or
  changes as you walk.
- **The first picture of signs, 2048 by 1024, is full** (1,016 of 1,024 rows), and the test says so. New places' signs go on a second one: put `1` sixth in the sign's entry in `art`, as `inverloch-bottle-shop.mjs` does.
  That one gets 128 rows taller when it has to (640 now with 582 used, and the test allows 640).

Tests: `tools/test-inverloch-rods-list.mjs`.

## Moorooka: Woolworths' front, up close (24 December 2026)

Ash, with a picture from his phone: "Do here. Near post office, there is maybe a bws here?" Between the post office's car park and the clinics, Moorooka Square was a long pale wall with signs stuck on it. It's in `moorooka-strip.mjs`
now: `squareSouth`, `squareEntry`, `squareNorth` and `squareGround`.

- **What it's from:** Street View, September 2026, from 8 spots on both sides of the road, each camera placed against the survey first, then every corner, sill, post and sign from two or more of them, so mostly good to 5 to 10 cm. What
  you can't see from the road (behind the car park's wall, inside past the doors) is left plain.
- **BWS is real, but it's inside,** by Woolworths, with no sign on this side in September 2026. Its name is on the tall sign at Durack Street, which was already here. So there's no BWS front. The GPS knows it, as BWS Moorooka Square (there's
  another on Tarragindi Road), and Brumby's Bakeries, Sushi Guru and Barra Boys, all inside too: `inside: true` in `sqFronts` gives a place to the GPS with no tag, card or front.
- **South to north** (`SQR`'s numbers: `x` along the front from the car park's corner, `o` out to the road, heights measured in metres above the sea and drawn 0.25 lower, `Y`): the car park with its driveway, island and pay board; FreeChoice, the
  tobacconist, under a flat awning on hangers; Botanicafé in the corner; the way in, under a folded roof on steel posts with the name on a curved concrete band; a shop being fitted out, with a plywood door behind cones and tape;
  a wall of doors; the fire hydrants behind a brick wall; a street tree and the way up to the clinics.
- **The model's own front is out** along here (`anOwnFront`, `anOwnRing`), by `tools/moorooka/square_front.py model`, which patches `moorooka-model.js`: run it again if that file's built again. Without the shops file it draws its own as before.
- **The kerb** ran straight across the car park's driveway. Two lengths of it are out (`sqKerb`, in `ownKerb`) and it dips to the gutter over its last metre.
- **The doctor** is at the foot of the Medical Hub's steps now. He was 28 m south of them, outside what's really a blank wall of doors.
- **`town.json`:** a street light moved to where it stands, and two parked cars added at the end of the list.
- **Names are plain lettering, not logos.**
- **How much it draws:** 6,400 triangles, 7 small pictures (2.4 million dots in all) and at most 8 more things to draw. Nothing loads after the town opens.

## Moorooka: cleaner concrete, and versions on its map (24 December 2026)

`tools/moorooka/groundwork.py` patches the model (`?v=112`); if the file clashes with main, take main's copy and run it again.

- **The curly pencil lines on driveways and footpaths are gone**, as in Inverloch (#1382). They were meant as "the odd crack". The road still has its own: Inverloch kept its road's, and Ash hasn't said about Moorooka's.
- **`town.json`, `height.png`, `ground.webp` and `ground-1k.webp` (a phone's) have a `?v=`** in Moorooka's line of `TOWNS`, the start of each file's SHA-256, as Inverloch's are. **After changing any of them, run
  `python3 tools/moorooka/versions.py`.** The test fails if you don't. The blocks in `surface/` and `detail/` have none: a phone may show an old one beside a new one for up to 10 minutes after an update.
- **`tools/flicker/poke.js` and `doubles.js` take a town** (`moorooka`), as `check.js` does. Without one they look at Inverloch, as before. `poke.js` ends with everything added up by what meets what. `doubles.js` compares
  Moorooka's surveyed buildings with each other too, and used to read shapes with shared corners wrongly, in both towns. The first lists for Moorooka are in #1571.
- Test: `tools/test-inverloch-moorooka-ground.mjs`.

## Moorooka: planes and helicopters on real ovals (24 December 2026)

Ash: "Spin up lots of agents to assign work not done yet". This was the first job in the plan. The day's plane, two helicopters and golden helicopter stood on a list of eight "ovals",
and none was one: one was inside a house on Beckford Street, one in the middle of Bellhurst Outlook, one off the edge of the map.

- **Where they stand now:** four of `town.json`'s `pitches`, off Goburra Street, Beaudesert Road (across from Keats Street), Fairlie Terrace and Assembly Street. `MOO_OVALS` in `app.html` has the clearest spot on
  each, and `mooDayRides(day)` puts one of the four rides on each oval. The helicopters' spots are 24 m or more from any building, tree, fence or road, and the plane's 35 m off Goburra Street and 16 m off Beaudesert Road.
- **The plane** takes Goburra Street and Beaudesert Road in turn, so it's never where it was the day before. They're the only two with 120 m of clear grass ahead and 10 m each side (its wings reach 5.2 m).
  Fairlie Terrace has 92 m before the shrubs, and Assembly Street 115 m between tall trees.
- **Why 120 m:** by the app's own sums it's off the ground after 54 m with the stick full up, 90 m at 60% and 108 m at half. Flown in a test browser from the oval off Beaudesert Road: 54 m, and 26 m up by 120 m; at 60%, 91 m.
- **The other golden helicopter** (`townCar` stands one somewhere different each visit) went 18 m beside any plane or helicopter, which could be right by a tree. Moorooka has its own open spots for it now (`roam`).
- **Didn't move:** the plane in Alexander Park, the golden plane, and the helicopter off School Road.
- **Measured from** `town.json`, with every tree at its widest, and against everything the model and the app draw there on Medium. **Not checked:** photos, or what's played on these fields. The streets are the nearest
  named public ones in the town's map; Fairlie Terrace is 228 m from its oval and Assembly Street 142 m.
- **Before you change it:** keep the strip in front of the plane clear of anything solid. Off Beaudesert Road that's 10 m each side of a line from (-283, 364) to (-280, 244), and off Goburra Street from (-1404, 1580) to (-1333, 1483).
- **Two more ovals could be used** if the ground's own data is tidied: `town.json` has yard fences right across the cricket ovals off Shaftesbury Street (24 pieces) and Elmes Road (18). Without them a helicopter
  fits at (1501, -1385) and (-1337, 1380).

`tools/test-inverloch-moorooka-ovals.mjs` runs a year of days: each ride on the map, on a sports ground, 12 m from anything and 25 m from a court; the plane's strip clear; and the right street on each.

## Moorooka: shop cards, the second lot (24 December 2026)

Ash's plan, Job 7: "Shop cards with hours and phone numbers". 53 more cards filled in (`DETAILS`, `moorooka-shops.mjs`), so 87 of 355 have hours, a phone number or a website, where 36 had. 24 shops have a plate on the door (18 before).

- **Where they came from:** the page each card links to, opened on 24 December 2026 and again before this went in. All are the business's own, but for the dentist at 101 Lyon Street (healthdirect). In
  `DETAILS` they're the ones with `on: DEC`. Not Google, and not the Australian Good Food Guide, whose hours had one restaurant shut six days a week.
- **What isn't there** isn't on the page: `u` for days a shop doesn't mention, and no hours at all for Helios (its page gives two different lots), Fourby's, City Hire, Oliver's, Motorworld, Moorooka Mechanical and AMehdi.
- **`shut(from, to)`** makes `x` for a shop that's away, both days counted. **`till(day, line)`** is a line that comes off the card by itself on that day, so nobody has to take the Christmas ones off in January.
- **Two shops with one name:** National Storage is on Ipswich Road and on Evans Road, so they're `NATIONAL STORAGE@1117` and `NATIONAL STORAGE@312`.
- **The Clubhouse's hours are two things on one card:** the cafe in the mornings and the bar later on.
- **Addresses that aren't where the sign is:** Moorooka Hyundai, Nissan and Suzuki all give 917 Ipswich Road, and Westpoint gives 1020, the same as Salters. The cards say what the businesses say. The signs weren't touched.
- **Changed since:** Moorooka Dental Care's card said to ring because its hours didn't agree. Its own page and Queensland Health now do, so it has them.
- **To check them again:** open the links. `node --test tools/test-inverloch-moorooka-shops.mjs` has the Christmas closures, by date.
- **Two shops on one wall:** a tap asks the narrower front first (`byWidth`, `inverloch-shops.mjs`). Ampac's card never opened (Greg's Office Furniture's long front was over it) until 25 December 2026; a test now checks every shop's can.
- **A third lot, 25 December 2026** (`on: XMAS` in `DETAILS`): 86 cards, 77 of them new lines and 9 added to, so 172 of 357 have hours, a phone number or a website, where 87 had. 49 of Beaudesert Road's 92 do, where 30 did. 45 doors have a plate (24 before).
- **Where they came from:** the page each card links to. It's the business's own, but for the two post offices (Australia Post), the community centre (Brisbane City Council), St Brendan's School (Brisbane Catholic Education), and Kingz, Stevo's and Bureau of Beauty,
  which are their booking pages on Fresha (`book`). 82 of the 86 pages were opened twice, on separate visits. Burson, Bureau of Beauty, Jessica James and Brushed n Co had one visit, and were checked against the notes from it.
- **Opening them twice** found three things to put right: when Sovereign Foods' pick ups start again, a second number for Concept Tiles, and which suburb the BP at 810 is in.
- **How the pages were found:** a web search limited to a shop's likely web addresses. A plain search for a small Moorooka shop gives directories, which aren't used.
- **13 and 1300 numbers are in the line of text (`t`), not on the Call button.** `p` only takes `07` and `04` numbers, and a test checks that. They're Auservin, Petal Peddlers, Guardian and Australia Post.
- **Open all day and night** is said in `t`, with no `h`: the 7-Elevens, the BP at 1129, McDonald's, Goodlife and Snap Laundromat.
- **On Fresha,** a page with `/a/` in its address is a business's own booking page (it says "Verified business"). The ones with `/lvp/` weren't opened or used.
- **Two of a name:** `BP@810` and `BP@1129`, `7-Eleven@841` and `7-Eleven@642`. The Woodworkers Company's showroom is `The Woodworkers Company@1095`, and its factory at 11 Baldock Street still has a card of its own with no hours.
- **Kingz's plate** hangs on the right-hand door, clear of the OPEN sign: it's the fourth number in the shop's line in `SHOPS` (`moorooka-strip.mjs`), which is only for the plate.
- **Dinder Kitchen's plate** can only be seen from close up. The next building is about 2.6 m away across Moorvale Lane, so a picture from further back is taken from inside it.
- **Closed or moved, by their own pages.** St Brendan's School shut at the end of the 2026 school year, and Print Systems gives an address in Coopers Plains. Ash said yes to taking those two down (25 December
  2026), so their signs, tags and cards are gone, and 172 Evans Road has no name on it. That makes 170 of 355 shops with details.
- **Cleo is one business with two signs, and both stay.** The Cleo Collective's web address goes to Cleo Hairdressing, whose own page gives Shop 1/49, so it was put to Ash as having moved there, and he said yes to
  taking the sign at the chemist's down. But Street View has both signs up in September 2026, his own photos, sent on 16 November, have the one at the chemist's, and Fresha lists The Cleo Collective at
  2/116 with the same phone number, and another business at 1/49. So it wasn't taken down. Which one it works from isn't known: go and look.
- **Look again after 2 January 2027.** Domino's, both post offices, Bugsy's, Red Rooster and Goodlife were showing Christmas week's hours, so their cards only have the ordinary days. The Woodworkers Company and WoodworkersXS have their Christmas hours in PDFs, which weren't opened.
- **Still blank: 185.** 40 are on Beaudesert Road and have no page of their own that a search finds (the small grocers, barbers and takeaways): somebody could ask them. 18 have a page that was down, turned the browser away, wasn't theirs or had nothing to add; they're named in the pull request. 127 haven't been looked for.

## Moorooka: what the GPS knows (24 December 2026)

Typing "playground", "toilets" or "bus stop" in Go to only reached the address finder. Now it finds 231 more places, and before you type there's a list of each kind: Parks and playgrounds, Sport, Schools and community,
Help and services, and Getting around, under the popular places, places to eat and shops.

- **`moorooka-gps.mjs`** is the list, with the other words each place is found by. `POPULAR` is the order of the popular places: those that are shops (Woolworths, BWS) stay where `MOO_FRONTS` has them, and are named there by the
  GPS's own name for them. `quiet` ones come up when you type, not before. Bus stops, taps and bike racks (`ask`) only come up when you type one of those words: 171 of them would crowd out everything on Beaudesert Road.
- **Where from:** the parks and what's in them, Brisbane City Council's page for Moorooka's parks (and its pages for Yeronga, Yeerongpilly, Annerley and Salisbury). Toilets, taps, bike racks and the bus stops' names, Council's open
  data in `moorooka/council/parks.json` (30 November 2026) and `street.json` (2 December 2026), CC BY 4.0. Where the stops and stations are, the town's own data (`busStops`, `stations`). The rest, each place's own page:
  police.qld.gov.au, Council's pages for the community centre, the archives, the pool and the tennis courts, Communify (The Social Space), C&K, Souths Rugby, SportUP (the soccer pitches), and Moorooka Presbyterian (it meets in
  St Brendan's Church). All read on 24 December 2026.
- **True now, and will change:** Moorooka Station has been shut since 2 March 2026, till late 2027, while it's rebuilt for Cross River Rail (Translink, 3 December 2026). Its line says so, and to take the 19 bus. The stop on the
  station's side of Ipswich Road, opposite Keats Street, is shut too, so it's left out. Evans Road Park is Victory Park now (it still comes up as "evans road park"). The model's own "Uniting Church" at 51 Mayfield Road was the mosque: it's called that since 26 December 2026.
- **Where Jump stands you** (`look`): on the ground, outside, at least 0.6 m off the traffic, not on a private lot, with nothing solid within 40 cm. `tools/test-inverloch-moorooka-gps.mjs` checks the map part with no browser.
  **After building anything near one, run `tools/moorooka/spots.cjs`** (about a minute): it stands on them all in the town and names any that something's now in the way of. It found one the day it was written, a bus stop that 218 to
  Bracken Street had put a power pole beside.
- **To see a spot as a player would, stand there first** (`T.standAt`), then let some frames go: the houses, shops and trees come in round the player, not the camera.
- **Search order**, as in Inverloch: the exact name, then whole words, then beginnings, then nearest. Accents and apostrophes in a shop's or a street's name don't matter in either town ("botanicafe", "dominos").
- **A guess:** which way in you'd use at a park, so the pin is where the way in looks to be. The parks' playgrounds, courts and memorials weren't all in the model when this was written.
- **Left out:** Bill Moore Park (no way to it by road on this map), Assembly Street Park (the way there stops 150 m short, at the map's edge), the station's toilets (shut), servos' toilets (Council's names for them are out of
  date) and Tarragindi's bowls club (closed for good).
- To add one: a line in `PLACES`, raise the `?v=` in `app.html`, `node --test tools/test-inverloch-moorooka-gps.mjs`, then `spots.cjs`.

## Moorooka: short links (24 December 2026)

`https://moorooka.prime3d.au/moorooka-vet` opens the town standing out the front of the vet, facing it, and shows a picture of it when it's shared, as Inverloch's links do. They work at prime3d.au and on GitHub Pages too.

- **`tools/moorooka/links.json`** is the list: each link's address, its name and words, and where it stands you. **`tools/moorooka/link_pictures.cjs`** takes each picture from that spot and writes `local/moo/places.json`, which
  `build.py` makes the pages from. Change `links.json`, not `places.json`, then run the script for that link, or with `words` if only the words changed (no browser needed).
- **After changing how a place looks, take its picture again:** `node tools/moorooka/link_pictures.cjs <served build> <link>`. With no names it takes every link that's in. How to serve a build is at the top of `open_town.cjs`.
- **All twenty are in** (25 December 2026). The Clubhouse, the community centre, the two schools and the parks waited (`wait` in the list) until what was being built there was in, then `link_pictures.cjs <served build> waiting` took their pictures.
  `go` is a place's name in Go to, for one that hasn't got its picture yet: it stands wherever Go to does when the picture's taken, and after that the link has a spot of its own (`at`). Pegg's Park, the Lions ground and Stimpson Park were moved
  by hand so you see the playground and the memorial.
- It leaves out a link that would stand you in a wall, or with something solid within 40 cm, and says which. `spots.cjs` stands on the links too.
- All the towns share one set of addresses, and the build stops if one's taken: Inverloch has `post-office`, `main-street`, `skate-park`, `bowls-club`, `police-station` and 26 more.
- No private homes. Look at each picture before it goes in.

## Moorooka Station, shut (24 December 2026)

From Ash's plan of 24 December ("The station, clubs and schools up close"). The station isn't there to do up close: it closed on 2 March 2026 to be rebuilt and
[reopens in late 2027](https://crossriverrail.qld.gov.au/stations-routes/salisbury-to-fairfield-line/moorooka-station/). So the town shows the building site as it stands.

- **`town3d/moorooka-station.mjs`** (in `MOO_PIECES`) draws it: the concrete barriers and shade cloth along Ipswich Road, the wire fence and gate, the site office, the white frames that will hold the new
  bridge, platform 3's lift shaft, both canopies with their blue edge netting, the block walls at the island's north end, platform 3's wall, the covered span lying beside it, and the mesh and chain wire that close the south end. One mesh and one picture.
- **Measured** from Street View, September 2026 (every picture's own date): 19 pictures from five spots on Ipswich Road. Each thing is where two or three of them agree, checked on the servo canopy's
  surveyed corner. The tops of all four bridge frames came out within 15 cm of each other, the posts 5.52 m apart, and the chain wire by the tracks 1.9 to 2.1 m high in two pictures facing opposite
  ways. Good to about half a metre; the five small trees behind the barriers, one to two.
- **Off the project's own plan**, because the road can't see it: how far back the canopies and platform 3 go. Nothing's drawn from its artist's impressions.
- **Moved on purpose:** the barriers stand on the model's kerb, up to 1.5 m back from where they are (2.8 m at the bend by Keats Street). Any closer and the town's own traffic drives through them. The gate
  stood open in the pictures, and it's shut here so there's no gap you can't go through.
- **Left out:** the big lattice crane (it's 330 m north, in Clapham Yard), a yellow crane that's in one picture from another day, the workers, the hire company's name on the barriers, and the banners' words.
  From Fairfield Road there's nothing to see: a bank and trees.
- **What the model leaves out for it** is asked by place as it's built, like buildings and kerbs: `tools/moorooka/station_shut.py` adds the questions to `moorooka-model.js` (`anShut`, `anOwnWay`, `anOwnFence`,
  `anOwnStop`, `anOwnMast`, `anNoStroll`, `anRails`), and they do nothing in a town that doesn't set them. Trains no longer stop there, the bus stop out the front has gone (it's shut as well), nobody strolls
  along the footpath behind the barriers, and the old siding is cut where platform 3 is built over it. **Run it again if the model's ever rebuilt.**
- **You can still walk in along the tracks** from the south, as you always could: the railway's own fence down there couldn't be placed from the pictures, so it isn't drawn.
- **A place can say which way Go to faces you:** `look` ([x, z, yaw]) on one of the model's spots, here set by the piece (`G.places` in `app.html`). Without one it keeps the way you were facing.
- **The fill under the span is a guess at its edges.** The model's land there is 3 to 4 m lower than the real yard, which has been filled since the survey.
- **When it reopens** the measurements for the finished station aren't in here. The project's scale plan fits the town to about half a metre, and its platform faces sit 1.5 to 3 m from the model's two tracks.

## Inverloch: Paperplay's end wall, and people round the new buildings (25 December 2026)

Ash, with a picture from his phone: "This wall appears bugged and on pavement. Also fix the people's walk paths around the new buildings".

- **The wall** (`PAPER` in `inverloch-inlet.mjs`, facing the empty block at 10 A'Beckett Street) was set 27 cm inside the building at the street end, so the old plain wall showed through its first 9 m and hid two of the
  newspapers' signs, and it began 1.3 m in front of the shopfront, on the footpath. It runs along the building's real side now, from the shopfront's face to its back corner, with an end to it at the street.
- **The people's paths** (`inverloch-walks.json`) were worked out before the church, the lane, Inlet, the school and the BP were built. They went through Inlet's bin stands, Paperplay's wall and the church's garden, and there were
  none past the school or the BP. Worked out again: 758 walks, and what's in people's way (trees aside) is down from 49 places and 54 m to 30 places and 30 m, all but two 20 cm brushes there before and none of it at the new buildings: a third is the walk by the RACV resort.
  - `inverloch_surfaces.js` reads 160 m further north, as far as the school and the roundabout. It takes the people out first (somebody standing on the church's drive left a gap in it), and `LEAVE` keeps walks out of the BP's forecourt, the
    school's garden beds, the roundabout and the plants behind the arcade.
  - `inverloch_walks.py`: `mend` joins two dead ends up to 4.5 m apart where the paving carries on between them, and a spot where several lines end goes to one join only. They came apart, so people turned back in the middle of a path.
  - `inverloch_steps.js` takes the people out too. Somebody's shoes were read as paving, and whoever came past next was 26 cm up in the air.
- **The model's own people** join the nearest walk from up to 30 m off, not 8 (`far` in `townWalkers`). 103 of the 162 in the streets had none that near, and paced about on the grass, seven of them across from the school and by the BP. In streets
  with no footpath they still do.
- **`tools/walkers/inverloch_blocked.js`** (new) goes along every walk in a running page and lists whatever is drawn or solid in the way. Run it after building anything beside a footpath.
- Nothing more loads, and nothing runs that didn't: the walks file is the same size to within a few KB.

Tests: `tools/test-inverloch-walks.mjs`, `tools/test-inverloch-rods-list.mjs`.

## Moorooka's playgrounds (`moorooka-playgrounds.mjs`, 24 December 2026)

Ten parks, each laid out as it is: Pegg's Park and Alexander Park in most detail, then the Lions picnic ground, Moorooka Playground Park, Moolabin, Tonks Street,
Poinciana, Veterans, Feldt Street and Tennessee Avenue. (Muriel Avenue, Stimpson, John Bright Street and Evans Road are the skate park's piece.) One set of parts (`parts`: towers,
slides, swings, sails, soft-fall, shelters, fences) is placed again and again in different sizes and colours, then there's a function for each park.

**Where things stand:** measured off Google's satellite view (marked 2026, but it shows no capture date), put on the town's metres by the survey's shelters and Council's taps: right to about 0.5 m
where you can see the thing from above, 1 to 2 m under trees.

**What they look like:** the newest pictures there are, and nothing from before 2024.

| Park | Pictures |
| --- | --- |
| Pegg's | Visitors' photos, January and February 2024; Street View, May 2024 |
| Alexander | Street View, May 2024. The four posts at each end are from above. The 50 m arc behind the playground shows in the photos, within 5 pixels of where the rules put it |
| Lions, Poinciana | Street View, September 2026 |
| Moorooka Playground Park, Moolabin, Tonks Street, Feldt Street | Street View, May 2024 |
| Veterans, Tennessee Avenue | The satellite view only |

**Guesses:** heights that can't be seen from the street, the backs of the climbing frames, the exact gym machines. At Veterans Park nothing since 2024 shows what's under the sails, so the grey
tower and swings are stand-ins, plain on purpose. At Tonks Street only posts show under the sail, so there are only posts. At Tennessee Avenue a tree hides most of the circle, and that part's empty.
Council was putting a frog pond and new turf into Pegg's Park until 21 December 2026: not here, as there's no picture of where.

**Before you change it:**
- **Budget:** under 20,000 triangles for all ten (19,700 now), and one 512 x 512 picture, for what's mostly holes: the oval's fence, chain-link, rope, and the drawing on a few panels. It's white, so
  each thing takes its own colour, and it's all in one mesh (`nets`).
- **The plane** on the oval stays at (-254, 462), and nothing here is within 25 m of it, so the far 50 m arc and the centre square aren't drawn. (The golden helicopter that lands in a
  different spot each visit can be on the oval too, 30 m clear of all this.)
- **What the model leaves out:** ten survey boxes (`gone`), two made-up boundary fences that ran through Poinciana's playground (`ownFence`), a few trees that aren't there (`ownTree`), and the rugby
  posts it puts on any football ground (`clear`: spots it stands nothing on. Posts go by the middle of the ground).
- A net works out its own size from its corners, so its ropes can't stretch. Sizes typed in by hand had some as thick as pipes.
- Things that lie on the ground follow it, and lift where it has a crease, so nothing comes through on a phone's ground or a computer's. The test (`tools/test-inverloch-moorooka-playgrounds.mjs`) checks that on
  the real height map, with the budget and the plane.
- Go to's spots for these parks are in `moorooka-gps.mjs`. Three moved to face the playgrounds; check them again if you build near one.

## Moorooka: the workshops off Ipswich Road (24 and 25 December 2026)

Ash: "Spin up lots of agents to assign work not done yet". The back streets off Ipswich Road are sheds, and every one of them was a two-storey block with rows of house windows. They're drawn in
`moorooka-workshops.mjs`, one of `MOO_PIECES`, a street at a time. Kensal Street is the first.

- **Where they stand** is the survey's: `SITES` has each shed's corners, and `at` is the middle of the survey's own outline, which is how `gone` tells the model to leave its box out. It never edits `town.json`, so every building keeps
  its place in the list and no other roof changes colour. Compared before and after by script, square by square over the town: only these buildings changed.
- **What they look like is from pictures, all dated.** Kensal Street was last driven by Street View in June 2022, which is too old, so nothing is from that. The fronts on the north side are from the corner of Ipswich Road, August 2026,
  which sees nearly all of them; 19's is also in the photos it was advertised with (it was let in January 2026). Roofs, yards and power poles are from the satellite picture of 17 November 2025. Measured in the August picture against the survey's walls,
  the two agree to about 20 cm along the street and 30 cm up.
- **Names** are only the ones a business's own site or a local directory has at that address: TeamMoto, TLC Mechanicals (15), Premier Grass and K9Grass (21). Three others have a sign you can see but no listing, so theirs are blank or say
  only what's sold: the corner at 961, the panel shop at 7, the washers and fridges at 15.
- **12 Kensal Street's house is gone** (a car park in November 2025), so it's left out: `CLEARED`.
- **Guesses:** 21's roller door and where its sign is, the doors at 25, and the fronts of 20, 22 and 29, which nothing in date shows. Those are plain on purpose. Backs and sides are plain too.
- **Colours are the pictures' own** (`asSeen`). At midday a wall in the shade gets a fifth of the light a roof does and the tone curve takes a slice off every colour, so a slate blue used plainly came out near black. This works Moorooka's
  own sun, sky and curve back out, for whichever way a thing faces. Give it a colour read off a photo. If the town's light ever changes, change `SUN` and the numbers in `asSeen` with it.
- **Light to draw:** one mesh with one small striped picture (ribbed iron, roller doors, blockwork, brick and solar panels are all bands of it, 128 x 256) and one picture of signs and windows, for the whole street. A street that's out of sight isn't drawn.
- **`clear`** has the spots of two things the town plants in yards (`yards.bin`) that aren't there: a flower bed across number 7's gate and a pair of wheelie bins.
- **Before changing it:** a shed is `shed(corners, { roof, sides })`; a wall with openings is `front(...)`, with heights in metres above the sea. `node --test tools/test-inverloch-moorooka-workshops.mjs` checks each shed is still over its
  own building, off the road and out of its neighbour's place.
- **Evesham Street,** and the sheds that run through from it to Baldock Street (16 to 32 Baldock are the backs of 9 to 41 Evesham), are from Street View, **October 2024: the newest there is of either street** (Ash, 24 December 2026, asked about
  2024 pictures where there's nothing inside two years: "Yes if nothing better"), and the satellite picture of 17 November 2025 for roofs and yards. Nineteen of the street pictures were matched to the survey's walls, and where the same edge is in two of
  them that gives how far back the wall really is: 36 is 0.7 m behind the survey's line, 40 is 1.2 m, and 22 Baldock's wall is 7 m back, under the awning the survey took for the building. Mostly good to 20 cm.
- **Names:** WoodworkersXS (34) is on its own site. The Woodworkers' factory, Bandesha Autos, AUSERVIN and Arcana were in `MOO_FRONTS` already. Signs left blank: 28's (it was Fulcrum Suspensions', whose own site has it in Fairfield Road now), 20's tall
  green board (the Woodworkers' stock warehouse in 2024, but their site doesn't list it) and the two at 22 Baldock (no listing).
- **Stand-ins that came out:** two of the survey's little buildings on this street are shipping containers (`CLEARED`, drawn from `CONTAINERS`), and four of the straight fences in the street fronts' table stood for hedges, containers and a fence that are drawn here.
- **Not where it is:** the longer golden hedge at 32 is 3 m further in than the real one, because the model has a car parked there. 20's front is half behind a tree in the pictures, so its lower half is a guess. The forecourts' grass and tar are the model's.
- **Lucy Street** is from Street View, **September 2026** (its corner with Ipswich Road, August 2026): the newest pictures of any street here. **Unwin Street** is from **September 2024**, and **Dexter and Baldock Streets** from **October 2024**,
  the newest there is of them (Ash, 24 December 2026: "Yes if nothing better"). Roofs and yards are from the satellite picture of 17 November 2025. Fifteen more street pictures were matched to the survey's walls.
- **Unwin Street past number 29** was last driven in June 2022, which is too old, so 33 to 41 keep the model's own buildings and only lose their house windows (`MOO_STYLE`, `kind: 1`: a shed). So do 30 Unwin Street, 10, 18 and 24 Dexter Street,
  33 and 45 Baldock Street, the building behind Fourby's and the Honda showroom at 1019 Ipswich Road, whose Dexter Street side is drawn over the model's wall.
- **Names:** the ones on the walls were in `MOO_FRONTS` already: Fourby's, Moorooka Car Clinic, Cashmans, Printplus, Tint a Car, Strut Specialists, A Grade Automotive, Moorooka Car Electrics and Independent Metal Fabrication. Where there's a sign but no listing at that
  address, it only says what they do: the detailers at 1 Lucy Street, the importers at 23, the sign maker at 29 Unwin Street. 11 Dexter Street was let to somebody new in August 2025, so it's blank.
- **`own: true`** on the eleven fronts it draws now (975 Ipswich Road, which is Fourby's, 4, 7, 8, 16 and 23 Lucy, 21, 23 and 25 Unwin, 44 and 1/44 Baldock): they keep their name tag, card and Go to, and lose the stand-in doors and boards.
- **Off the survey's line:** 8 to 16 Lucy Street stand 2 m further back than the survey has them, 23 Lucy Street 2 m along (as it was already moved in `MOO_STYLE`), and 5 Dexter Street's far side is 2 m in, or it'd be in the lane.
- **Guesses:** the near half of 6 Lucy Street, which is behind a tree (it's the other half's mirror), units 6 to 10 at 44 Baldock Street (they're unit 5 again, by where the driveways are), backs and sides, and the gap in 25 Unwin Street's fence.
- **What a street was painted on is let go** (`letGo`) once its pictures are packed onto one: an iPhone hasn't much room for them. All six streets are 12,258 triangles, 12 draws and 1.9 million pixels of picture, and cost about what the boxes did.
- **Before the browser's flicker check,** the ends of a `coping` are 2 cm in from the wall's: level with it they sat on the next wall round the corner and flickered (seven corners on Evesham Street, 25 December 2026).

## The Clubhouse, 76 Koala Road (25 December 2026)

The old Moorooka Bowls Club, up close: the long low brown-brick building with its deep maroon edge, its verandah and ramps, and what the greens are now. It was the model's plain box, three striped squares and a
made-up sign.

- **`town3d/moorooka-clubhouse.mjs`** (in `MOO_PIECES`) draws it: the building in one part, the greens in another. Three draws and one 1024 x 320 picture.
- **What it's from, with the dates.** The newest pictures were used first, and 2024's only for what nothing newer shows (Ash, 24 December 2026: "Yes if nothing better"). Nothing's from before 2024.
  - *17 November 2025*, straight down (Esri's World Imagery, and its sharper layer of 25 September 2025): the shape of the roof, every row of solar panels, the greens, the pitches and their goals, the benches,
    the path along the building, the tables and umbrellas, the black fence, the parking bays and the red hump on Koala Road.
  - *July 2024*, Street View on Koala Road: the front, its windows, door, canvas hood, ramp, rails, signs, garden and driveway, and the trees behind the black fence.
  - *May 2024*, Street View on Vendale Avenue: the side to the greens, the shelter with the clock, the floodlights and the young street trees.
- **Measured.** Each Street View camera was fitted to the corners of the roof (about 1 degree out). Every wall on both sides then gave the same maroon edge, 32.2 to 33.3 m above sea level, and the survey's
  eaves are at 33.3. Good to 20 cm on the building and about a metre on the ground.
- **The driveway** is one sheet of concrete from the walls to the road (`FORE`), with a wedge of grass by the garden. It's laid along a 2.5 m grid (`spread`), so it follows the land and has no seams. The model's
  kerb is left out for three of its 6 m lengths (`ownKerb`) and drawn here dipping to a lay-back. The page had a tubular fence right across it (its lot is "70 Koala Road" in the fence list): that's gone.
- **The trees along the front** are the pictures' (`TREES`): a golden one, two big dark ones, another golden one and a tall palm. The model's four are left out. One was a pine 24 m tall.
- **The colours of the front are lighter than you'd expect in the code.** It faces away from the town's midday sun, and brick the colour it looks in the photo came out nearly black. The backs of the solar panels
  are brighter than white (`UNDER`) for the same reason: hardly any light comes up from below, and it's green.
- **The greens.** The one by the road is two small synthetic pitches now. The middle one has picnic tables on it, as they stood that November day. The survey has all three level, but its ground is a 5 m grid,
  so the banks come up through their edges: each lies 26 cm over its level, pulled in a metre or so where it has to be (`lie`).
- **The name.** The front said MOOROOKA BOWLS CLUB in July 2024, so that's what's on it, in plain letters. It's The Clubhouse Moorooka now (its own website, December 2026), and the town's tag, its card and Go to
  say that. On the side to the greens you can still read BOWLS and CLUB in old paint; a tree hides whatever comes before them, so nothing's there.
- **Guesses:** the windows on the side to the greens carry on behind the trees, which is about half that wall; the back corner and the sides nobody can see are plain brick; the heights of the two lower roofs at the
  back; how far the bays and the hump are from where they're drawn (the model's roads are up to 3.5 m from the real ones there).
- **Left out:** the cafe's logo, the stacked kegs, the festoon lights, a mast between the greens that's only in one picture, and the fourth green to the north, which is rough grass now.
- **People out walking** keep to the footpath beside it (`noStroll`). The model walks them a metre outside a footpath's middle, which here was along the black fence and through the garden.
- **For the next piece:** `ownGreen(x, z)` keeps `townBowls` from drawing a green, and `place(fronts, people)` lets a piece say where its own shopfronts in `MOO_FRONTS` really stand, as `moorooka-strip.mjs` does.
- **Leaving out a tree changes every tree after it in the list.** The model rolls each one's size and turn by its place in the list, so a bush 200 m away grew over a bus stop's spot. After any change to an
  `ownTree`, run `tools/moorooka/spots.cjs`.

## Moorooka: for sale signs, and pink pins on what's for sale (24 December 2026)

Inverloch's signs, card and pins (`town3d/inverloch-sales.mjs`, shared, not copied) with Moorooka's own list. Pressing **For sale** in Layers puts the pins up. No detail is put on the houses (a list with no
`houses` gets none) and there's no house to walk into: Ash hasn't picked one.

- **The list** is `tools/moorooka/sales.csv`: 28 homes, each with its address, its price as listed, its link, the day it was checked and the agency it's listed with. Every listing page was opened on 24 December 2026, on Homely, Domain,
  Harcourts' and Ray White Moorooka's own pages. realestate.com.au doesn't let itself be read this way, so a home that's only there is missing.
- **Contacting the agent** (Ash, 25 December 2026: yes to "look up the agents for Moorooka's 28 homes and add the same buttons there"): the same buttons as Inverloch's, from the same `CONTACTS`. 17 agencies, read
  off each listing, and their numbers off their own office pages that day. Seven had no office page that could be read (Mark Ward Property, Property Network Salisbury, Torres Property, REMAX HRG, Base Property
  Group, Stalwart and Q Realty), so theirs is the mobile on the listing or their site. The signs and pins are in each agent's colour, below.
- **In their agent's colours** (Ash, 25 December 2026: yes to "Do you want them in each agent's colours, like Inverloch's?"): the band on the sign, the pin from above and the tag on the card. Twelve looks for the 17
  agencies, off their logos on Domain and Homely that day: two Ray Whites, two Harcourts and two Places share theirs, and Mark Ward, Torres and Base are all black. The words are dark on Place's orange, Better
  Homes' green and Property Network's teal, where their own white is too faint to read. A town's drawing has only the looks its list uses (`looksIn`), and past seven they go under the numbers.
  Moorooka's model takes no light of a board's own (`onMesh` and `emissiveMap` do nothing there), so in the shade orange came out brown: its boards are `unlit` (`bright`), as the shops' signs are.
- **A card that's just come up can't be pressed for 0.4 s** (`SETTLE`, both towns). It opens as the finger lifts, and the phone's click came just after, on whatever was under the finger by then: at 28 Millicent
  Street one tap opened the card and pressed "Make this house high res". It could as well have been Call.
- **Homely keeps old listings.** It still showed one home that had sold nine months before and one withdrawn just as long ago. One that's only on Homely and isn't new needs a second page that agrees.
- **Left out on purpose:** anything under offer, off-market or not on the market yet, land with no home on it, a house and land package with no address, and one listing that nothing newer backed up.
  Homes that aren't for sale aren't named here or in the files.
- **Where each stands** is worked out by `tools/moorooka/sales.py` from what's already here: `council/lots.json` for the block, the ground plan for grass, and the town's buildings, fences, trees, cars and yard
  things. A house's is on its own block, in front of its own house. A unit's is just inside the front of the complex. It keeps out from behind front walls, hedges (`MOO_LITE`) and low trees; where a wall
  shuts off the whole front lawn it stands against the wall's street side. 12A Moriac Street's house isn't in the town, so its sign stands at the end of its driveway.
- **To do it again,** follow the steps at the top of `sales.py`: change the csv, run it, run the test. Run it as well after the driveways, footpaths or car parks change: `--check` says if a sign would move.
- **On a computer** the ground moves up to 30 cm when the sharper town comes in, so the signs are put up again on that (`P.swapped`). Nothing's redone on a phone, or in Inverloch.

## Moorooka Community Centre (24 December 2026)

Ash: "Spin up lots of agents to assign work not done yet". `town3d/moorooka-community-centre.mjs` draws 40 Gainsborough Street as it is, in place of three
of the survey's plain boxes: the brick hall with its long red roof and low front, the meeting room and yard on the east side, the link, house and garage on
the west, the brick and render wall along the street, and both drives with their parking.

- **What it was measured from.** Walls, doors, windows, signs and the front wall: Street View from four spots on Gainsborough Street, May 2024. There's nothing
  newer, and Ash said "Yes if nothing better" to using it. Roofs, drives, paths and what stands where: satellite pictures of 25 September and 17 November
  2025, which win where the two differ. The four spots were worked out together from 24 points seen in two or more pictures (mostly within 3 pixels), then set
  on the survey's corner. The front should be good to 0.2 m, and what's behind it to about 0.5 m.
- **Guesses:** the back of the hall and the lower roof along it (seen only from above), the backs of the wings and the house, the garage door, how high the
  yard's block wall is, and the tables under the shelter. The tiles on the tall dark sign are plain colours, not its pictures.
- **Left out:** the small street tree on the verge (it was there in November 2025), because here it hid the hall and its sign; and the notices on the doors.
- **It stands on the model's ground, not the real one,** which is up to 0.4 m higher on the west side. So the front wall sits lower at that end, and the steel
  stairs have ten treads where the real ones have eight.
- **The model had both street crossings in the wrong place:** one ran into the front wall, 14 m east of the real west drive, and the other was 6 m east of the
  real east drive. `ownKerb` and `ownPath` leave out the kerb and the path there, and `grounds` draws them again where they belong, with grass over the old
  crossings (`GRASSY`, `LINKED`). If the ground plan is ever put right here, those can go.
- **Before changing it:** it has its own numbers, `x` along the front and `o` out to the street (`F`). The front's detail is all in `hallFront`. `PAVED`, `PATHS`
  and `SANDY` are both what's drawn and what you stand on. The walls you bump into are a separate list, `walls`, so move the two together.

## The skate park and three smaller parks (24 December 2026)

Ash: "Spin up lots of agents to assign work not done yet". `town3d/moorooka-skate.mjs` draws the Peter Scott Skate Park in Muriel Avenue Park (with
its half court, picnic table, seat, bins, tap, logs and dirt track), Stimpson Park's memorial, toilets and drinking fountains, John Bright Street Park's
half court and shelter, and the dog park at Evans Road. All four were plain grass, and the toilets were a white box.

- **What it was measured from, newest first.** Nothing is older than 2024.
  - Skate park: a drone video (November 2026) and a photo from the car park (November 2026). 14 stills from the video were placed together, corners within
    about 1.5 pixels, and squared to Google's aerial (imagery marked 2026, no day given). An aerial dated 25 September 2025 shows the same layout, there
    and in the other three parks. Two ways of measuring the curved bank agree to 2 cm. A person standing on the slab comes out 1.67 to 1.76 m tall. Five
    close-ups of January 2024 were looked at for the ramps' shapes only.
  - The half court under the trees: the same video, and a photo of January 2025 for its hoop and logs.
  - Stimpson Park: the aerial, Street View on Ipswich Road and Beaudesert Road (September 2026), and a photo of the arbour (November 2026).
  - Dog park: the aerial, the council's outlines of the two yards, Street View on Beaudesert Road (September 2026) and on Evans Road (May 2024: nothing newer).
  - John Bright Street Park: the aerial, which shows every line on the court, and Street View on Gladstone Street (April 2024: nothing newer).
- **The slab leans.** In life it's level. The model reads its ground every 5 m on a computer's High and every 10 m on a phone and everything else, and it
  climbs 0.6 m across the slab, so a level one stood up like a stage at the south end. `lie()` leans it with the ground, 3.6% at most, just clear of the
  highest point under it. Every height is over that. One bank of grass runs right round the slab and its paving, because the model's ground is up to 1.5 m
  lower than the rim there. The paving stays up with the slab beside the steps, so they're the height they measured on either ground. If the ground jobs
  level this patch, it all straightens by itself.
- **Where you stand is what's drawn.** Every top goes into `footing()` as it's drawn, so there's no second list of heights to keep in step. Each one
  counts 3 cm past its edges, so there's no crack to drop into. Walls are only fences, logs, posts, seats, tables, bins, trunks and stone walls.
- **Guesses:** the half court, picnic table, bins and seat are under trees from above, so they could be a metre or two out. So could the path past the
  paved ring. The dirt track's line is from the aerial, but how high its rollers and banked turn are isn't known. In Stimpson Park: the arbour's far posts, how the low
  wall steps round the back of the court, the plants, and the last word of the arch's second line (WORLD WAR TWO: flowers cover part of it).
  The dog park's far fences are the council's outline. Its gates stand open here so you can get in; in life they're kept shut.
- **Left out:** the council lists a picnic shelter at Muriel Avenue Park. No picture from 2025 or 2026 shows a roof, only the table, so there's no roof.
  The graffiti isn't copied: the blue shapes and black scribble are our own, and say nothing. No crest on the council's sign.
- **What the model leaves out for it:** the box for the toilets (`gone`), four trees that aren't there (`ownTree`; one was the skate park's power pole),
  and 14 back fences the model makes up along lot lines (`NO_FENCES`): 13 cut John Bright Street Park into house lots, one of them under the hoop. Those go
  through `T.hideFences`, which `app.html` adds to the ones taken out with the construction worker's pencil.
- **From high up** some grass covers it. Over 150 m up the app draws the ground from every second point (`plan`, "Lighter Moorooka"), and over 400 m from every fourth.
  Worked out from the app's own rule, not seen: on a phone that hides about 30 of the 165 square metres of paving, by the ring, and from 400 m most of the
  memorial's court too. On foot, in a car and lower than that the ground's whole.
- **Before changing it:** `BANK`, `LOW_`, `UP_` and `RIM_` are rows of points across the ramps, metres from (-1090, 925). Move a foot and the floor's edge
  has to move with it (`NORTH` and `SOUTH` take theirs from the same rows). Try it on ground read every 5 m and every 10 m: the first go had gaps under the
  steps that only a phone would have shown. `tools/test-inverloch-moorooka-skate.mjs` finds holes, hidden steps, spikes in the floor and blocked gates.
- **How much it draws:** 9,900 triangles in 8 pieces, and pictures that come to 0.4 of one 1024 by 1024. From the five New to check spots that's 0 to 29 more
  things to draw, out of about 200 to 450.
- **Photos that would settle the guesses:** the half court from its hoop end, with the slab behind it; the picnic table and bins with the court in view; the
  dirt track from its south end, with somebody standing by a roller; the memorial's court from under the arbour; each dog park gate.

## Moorooka State School (25 December 2026)

Ash: "Spin up lots of agents to assign work not done yet". `town3d/moorooka-state-school.mjs` draws the school as you see it from Sherley Street and the corner
of Beaudesert Road: the three red-roofed timber blocks with their verandahs, the tall brick block and the low one in front of it, the black steel fence with
both gates, the paving inside the foot gate, two cypresses and the big old tree. It stands in place of two of the survey's outlines.

- **On purpose, only what a passer-by sees:** no notices, no crest, nothing about gates or times. The only words are the school's name, on the corner. What's
  behind the front blocks is plain boxes under the right roofs. The white hall, the pool and the tennis courts are the model's, as they were.
- **What it was measured from.** Walls, verandahs, stairs, fence and trees: Street View from five spots on Sherley Street and Beaudesert Road, May 2024. There's
  nothing newer, and Ash said "Yes if nothing better" to using it. Roofs, paths and what stands where: satellite pictures of 25 September and 17 November 2025,
  which win where the two differ (the big tree is 18 m across, as it was in 2025). Each photo's camera was placed against the survey first. The east block and
  the fence should be good to 0.3 m, and the west block's ends to about 1 m: the photos and the satellite disagree there.
- **Guesses:** the backs of the timber blocks, the height of the middle one's front gable (it's behind trees, so it's in proportion to the east one's), the low
  porch and the room on its east end, the tall block's ground floor, the plain blocks' heights, and which verandah doors are where.
- **The fence** is 2.4 m high on a low concrete edge. Its bars are a see-through picture, two triangles a panel, in a mesh of their own, so they throw no shadow;
  the posts do. It runs from the neighbours' to the pool. There's about 2 m more grass between it and the footpath than in life, because the model's footpath is that much
  further out. It stops at the pool, so the grounds are still open from the oval side, as they were.
- **The drive at the vehicle gate** needed the kerb down: `ownKerb` leaves out two lengths, and `street` draws what's left of them.
- **Before changing it:** it has its own numbers, `x` along Sherley Street and `o` out to it (`F`). `EAST`, `MID` and `WEST` hold each timber block's roof edges, ridge, eaves
  and floor, and everything on a block hangs off those. `FENCE` is both what's drawn and what you bump into. Tom Price stands just outside it, and the test checks he still does.

## St Brendan's (25 December 2026)

Ash: "Spin up lots of agents to assign work not done yet". `town3d/moorooka-st-brendans.mjs` draws St Brendan's on Hawtree Street: the brick church with its round
window and wide steps, the lawn in front of it with its two benches, the drive beside it, the old timber house, the front of the school, the brick piers and wall along
the street, and the old street trees with pale trunks. It stands in place of three of the survey's outlines. You can walk in between the piers, up the steps and into
the church's porch, and up the drive or round the south side to the car park.

- **What it was measured from.** The church's front and north side, the house, the school's front, the walls, the paving and the trees: Street View from three spots on
  Hawtree Street, May 2024, the ground in the photos laid out flat. There's nothing newer, and Ash said "Yes if nothing better" to using it. Roofs, and what stands
  where: satellite pictures of 25 September and 17 November 2025, which win where the two differ. The church's front should be good to 0.2 m, the piers to 0.3 m, and the
  drive, 20 m off in the photo, to about a metre.
- **At the school, only what a passer-by sees:** no crest, logo or motto, no notices, nothing about gates or times. Behind the front it's
  plain boxes under the right roofs.
- **The school's name came down** on 25 December 2026: the school closed at the end of the 2026 school year (Brisbane Catholic Education's page), and Ash said yes to taking its signs down. It was on the
  white wall and on the panel by the gate, with a name tag and a card. The place stays in Go to, which says it was a school until then. The church keeps its sign.
- **The church's name.** `MOO_FRONTS` had 27 Hawtree Street as the Moorooka Presbyterian Church, off a sign in Street View. The building is St Brendan's: GCatholic.org's
  entry (updated 9 November 2026) and the council's heritage list both give that address. Moorooka Presbyterian meets in it, as `moorooka-gps.mjs` says. So the name tag
  says St Brendan's now, and the church is in Jump to.
- **Fences.** Two of the town's tall back fences are left out (`ownFence`), one either side of the church: there's a low brick wall down its south side in the photo, and
  nothing between it and the house. The school's own fence stays, and its green one on the street now runs on to meet it.
- **Guesses:** the church's south side and back, where the low wall down that side stops and starts past the gap, the corner pier, the windows past the side door, what's round
  the top of the church's front behind the leaves, the house's back and sides, the back of the school, and the colour of the round window's glass (green in the photo, which may
  be the trees in it).
- **What the model made up here:** three double drives, in front of the church, the house and the school, and a drive 3 m too near the church. They're lawn again, with the
  kerb and footpath drawn across them, and the three cars parked on two of them are left out (`CARS`, through the app's own list, `T.tidyCars`).
- **Before changing it:** `x` runs along the street from the church's south corner and `o` out to it (`F`). `churchFront` is the front by itself. `PAVED` is all the paving,
  in rows: it draws the slabs and says how high you stand on them, so change it there only. The bricks are one 3 m picture laid in pieces (`bricks`), so they keep their size.
  `floor` has the steps in it, and `walls` the porch: move them together. The wall is at `WALL`, 0.9 m nearer the church than in life, to clear the model's footpath.
- **Still wrong in the model:** the hall at 22 Brier Street is called Moorooka State School's in `MOO_STYLE`. From above it's on St Brendan's block.

## Inverloch: two things in one place, all over town (25 December 2026)

Ash, with a picture of the flats behind the BP: "Fix and look for similar. We've had this issue a lot b4 with two things competing".

- **The flats** (`inverloch-bp.mjs`, until 27 December 2026, when the real row took their place): the balconies' boxes ended level with the walls at each end of the building. The near ones stop 3 cm short, behind the wall, and the far one's pale frame goes round the corner 4 cm out from it.
- **Why it wasn't found:** `tools/flicker/check.js` saw it straight away when pointed at it, but nobody had. Over the whole town it looked at the first three places it came to for each two colours, out of 82,000, and this
  wasn't one of them. Now:
  - It leaves out two surfaces that are back to back (only one is ever drawn from where you stand) and any that's pulled towards you. That's nine in ten of them: 9,000 are left.
  - `FLICKER_EACH=6` takes the biggest of each two colours, spread out, not the first. **The whole town takes about 20 minutes that way:** `FLICKER_EACH=6 node tools/flicker/check.js inverloch http://localhost:8765/3dModels`.
- **`tools/flicker/planes.mjs`** (new) finds them from the shapes alone, in about a second and without a browser, so **it's in the tests every pull request runs**: Rod's list (`test-inverloch-rods-list.mjs`) and everything you
  drive (`test-inverloch-no-flicker.mjs`). Anything new that hands its parts to `addParts` can have the same: `assert.deepEqual(fights(parts), [])`. It only sees one piece at a time. Pieces against each other, and against the model's own houses, are `check.js`'s.
  **It can't see into a courtyard,** and until 26 December 2026 it missed the top of a window's sill in a wall that faces north or south. `check.js` found both by the shops: the sill of every window built with
  Rod's list's kit (its back was 2 cm inside the opening, level with the bottom of it), and in the arcade the fridge's foot and the sill under the Gippsland Providore sign.
- **What else it found, and fixed:** 56 spots in the five places from Rod's list (Inlet's sills, the school's fascia, handles, the church's sign, the kerb marks into the BP), a few more at the bowls club and the yacht club the night they went in, the Williams Street cabins' fascia, which had the wall behind it all the way
  round, the kerbs' ends and one kerb's face on A'Beckett Street, the boat ramp's edge against the timber pier, the boards on the Ayr Creek and Screw Creek footbridges (3 mm over their frame, now 2 cm), the club rooms' lean-to (it had a back
  wall on the club rooms' own), and Rescue 31, the fire truck, the hot rod and the bus.
- **Left:** sticks that cross in the driftwood teepees and leaves in bushes, which are meant to, and the hood over the side door of two of the model's own houses (-1556, 373 and -1437, 449), a line a few pixels high.
## Moorooka: driveways that reach the road (25 December 2026)
`tools/moorooka/driveways.py` finds the driveways that stopped on the grass and paints each on to the kerb in `surface/`. Its top says how to run it and what it goes by; `tools/moorooka/driveways.json` has the outline of each one it painted.
- **1,092 driveways reach the kerb now**, over the footpath, half a metre wider each side there. The paint stops at the kerb's line. The kerb itself isn't lowered yet: that's the next pull request. Its face starts 2 cm up, so from the road a thin line of ground shows at its foot, pale beside a driveway and green beside grass.
- **Why they stopped:** 691 had a crossing until 12 and 13 December, when the footpaths were redone and the verges laid again (516 of them went in [`8a5e376`](https://github.com/Ashley-Pettit/3dModels/commit/8a5e3763)). The rest never had one. If the verges are ever done again, keep whatever is inside an outline in `driveways.json`.
- **Left alone, 282 other pieces of concrete that stop short:** 56 patios, 45 surrounds of swimming pools, 45 that lie along the street, 31 paths, and others; run it and it counts them by reason. A patio or a pool on a corner block looks just like a driveway from above, so it checks `yards.bin` for a pool, a barbecue or a table.
- **`tools/moorooka/driveway_things.py`** moved what stood in the way: front fences open where a driveway crosses them (`c` in `MOO_LITE`, in the beta page too), and so do side fences; trees, letterboxes, bins, parked cars and eight bus stops shifted over. Street lights by `tools/ground/clear_paving.py`, kept to these driveways.
- **Move a tree or a parked car, don't take it out of `town.json`.** The model gives each its size, turn and colour by its place in the list, and picks which trees a phone leaves out the same way: take one out and trees and cars change all over town.
- **Don't paint a driveway where a piece has covered one over with grass** (the community centre, St Brendan's): those aren't there in real life. They're in `NOT`, at the top of the tool.
- Guesses: where a crossing never was, its place is only the driveway's own line carried on. None were checked against Street View.
- Test: `tools/test-inverloch-moorooka-driveways.mjs` (none past the kerb, each reaches it, no tree on one, no front fence across one).

## Moorooka: car parks with bays, kerbs and a way in (25 December 2026)

Twelve car parks people use were bare asphalt, some with cars standing about on it. `tools/moorooka/lots.py` lays them out and checks them, and `moorooka-lots.mjs` draws them: one thing to draw each, no pictures, 17,274 triangles in all on a computer's ground and 13,340 on a phone's.

- **Change one in the tool, not in the piece.** `python3 tools/moorooka/lots.py` works them out and writes the numbers into the piece, `--plan <folder>` draws each from above with where a car can go tinted, `--check` only looks. It stops with a list if a bay is off sealed ground, or in a garden, a hedge, a building, a fence, a tree, a canopy's post, somebody who stands there or another bay; if there's less room behind one than there should be; or if a car can't get to it from the street.
- **Then, in this order:** `lots.py --cars`, `kerb_drops.py --write` (if a way in moved: its `LAID` has the crossings laid here), `tidy_things.py --write`, `versions.py`. `--cars` puts the town's own parked cars (`town.json`) in the bays: each row gets as many as its `fill`, from the ones round it first, then from a car park that has too many, and only then new ones on the end of the list. It never takes one out, as a car's look goes by its place in the list. If nothing's changed, it changes nothing.
- **All of it is laid out from pictures now.** Ten were by rule at first. Google's view from straight above, at its closest, was laid over the survey's walls (it's marked 2026, with no date for when it was taken), with Street View beside it. Where each part comes from, and what's a guess, is over it in the tool.

  | Car park | Street View | What's there |
  |---|---|---|
  | Liberty and Subway, 1029 Ipswich Road | Aug 2026, side streets Oct 2024 | 18 bays; in from Dexter Street, Ipswich Road and the lane off Michlin Street |
  | 7-Eleven, 841 Ipswich Road | South Street Sep 2026, Ipswich Road Sep 2024 | 14 bays; in from South Street and twice from Ipswich Road |
  | Ampol, 345 Beaudesert Road | May and Oct 2024 | two long bays end to end; in from both roads |
  | 102 to 108 Beaudesert Road | Sep 2026, Pampas Street May 2024 | three yards with palings between; the dentist's has six bays and an accessible one out the front |
  | The ward office, 122 Beaudesert Road | Sep 2026 | five bays: two to the road, and three to the wall, two of them accessible with a striped strip between |
  | Snap Fitness and the restaurant, off Mayfield Road | May 2024 | 19 bays |
  | Behind 182 to 190, off Wall Street | May 2024 | 11 bays behind a hedge in blocks; in at the north end |
  | Behind 148 to 160, off Wall Street | May 2024 | two yards; two slanted bays |
  | Behind Moorooka Mall | May 2024 | two yards, nothing painted but the loading bay's yellow lines |
  | Behind the Willow Hotel | May 2024 | room for three, nothing painted |
  | The chemist's; Moorooka Square's Lyon Street side | not used | as before: they agree with the closer view |

- **Guesses:** the plants; the westernmost bay by Dexter Street, under a tree; how long the slanted bays behind 148 are, in a wall's shadow; the striped strip between the ward office's accessible bays; where the way in to the Mall's first yard runs, in deep shade; and how far west the Square's slanted row goes.
- **The town's ground is wrong in places** by a few metres, so concrete or bitumen is laid over it here (`slabs`, `tar`), 3 cm up: grass over the 7-Eleven's South Street side and Liberty's edges, the Ampol's Beaudesert Road crossing 7 m too far north, and ways in that aren't there at the 7-Eleven's corner, by Liberty's steps on Michlin Street and at the south end behind 182 to 190. Those have a garden or a footpath across them now. If the ground's painted again, put those right in it, and take what's laid here off. You stand on what's laid and the paint goes on top, but the parked cars don't know it's there, so their tyres are 3 cm into it.
- **Cut along the ground's creases.** The ground is flat in each half of a square of a 5 m grid (10 m on a phone). `GROUND` has that grid, and each panel is cut along it first, so it lies flat and there are far fewer pieces. The tool knits the panels together (`knit`), so no dark line shows between two. If the model's grid ever changes, run the tool: a test compares the two.
- **A servo's canopy** has a flat slab under it in the model, up to 20 cm over the ground in places and under it in others. The concrete here goes over the top of whichever's higher, with a ramp half a metre wide down to the yard. It's one surface with the yard's (`L.high`).
- **The fences round them** are in `MOO_LITE` (`app.html`), after "round and between the car parks", with the town's other front fences. Little Village has railings and a gate on Pampas Street, and no drive to Beaudesert Road. The hedge on Wall Street ran through the noses of the bays: it's in the piece now, in blocks, where it is.
- **Not drawn:** the Willow's weatherboard shed, the container and shed behind 148, the 7-Eleven's hire trailers and its air and water, and the grass behind 102. The model stands a canopy's posts round the whole box of its outline (`anCanopy`), so three stand in the open at the Ampol and the 7-Eleven, where the roof is an L.
- **The lines already in the ground pictures** (35 of them, at the chemist's and the Square) are used as they are, and only the missing ones are drawn. They're not quite where the picture has them: 13 at the chemist's belong 0.9 m nearer the shops and 0.85 m further south, and the Square's belong about 2 m nearer Lyon Street.
- **Good already, and left alone:** Moorooka Central, the Square's west side with the hotrod, and the yard under the clinics. Behind 193 to 205 there's nothing left to lay out: the shed as it's drawn now covers it.
- Test: `tools/test-inverloch-moorooka-lots.mjs` (every bay clear, every car straight in one, nothing sunk in the ground, no flicker, no gaps between panels, the grid the model's).

## Moorooka: kerbs that drop at the driveways (25 December 2026)

The kerb is 2 to 3 cm high at 4,850 driveways, old and new, with a slope of 0.6 m up to the full kerb each side, on Medium and High. It stood straight across them, 18 cm high as a rule.

- **`tools/moorooka/kerb_drops.py` finds them** along every kerb as the model lays it, from the ground plan behind it, and writes `kerbDrop` into `town.json`: three Int16 numbers each, base64, in decimetres (the middle of the low part on the kerb's line, x and z, and half how long it is). Its top says what it goes by. **Run it with `--write` after any change to `surface/` or to the streets, then `versions.py`;** `--check` says whether that's needed.
- **A crossing that a piece draws itself isn't in the ground plan,** so it goes in `LAID`, at the top of that tool. The two at 106 and 108 Beaudesert Road (`moorooka-lots.mjs`) are there.
- **`tools/moorooka/kerb_model.py` puts it in the model** (`x1`, `?v=114`). If the model's changed on main, take main's copy and run it again. It also leans the kerb's face out at the foot and takes it 15 cm under the road, which closed the thin line of grass that showed there, and joins straight pieces up to 40 m long, which saves most of what the drops cost.
- **`tools/moorooka/kerb_lines.mjs`** lays the kerbs in Node with the model's own code, no browser. The finder and the test both use it.
- **534 driveways were paved the last 0.3 to 1.4 m to the kerb** (`kerb_drops.py --pave`): they stopped at a footpath with a strip of grass in front. They're in `driveways.json` with `last`. The brown smudges there say most had a crossing before the verges were laid again.
- **`tools/moorooka/cars_off_path.py`** moves parked cars off footpaths, and away from the kerb where it drops. A footpath can be 7 m from the kerb, further in than `driveway_cars.py` allowed for. Run it after paving or footpaths change. Two cars still stand over a footpath, at (93, 1416) and (1014, 1606): nowhere was free within 150 m.
- **A computer that swaps to the sharper ground** keeps the kerbs it opened with, so a low one can be a few centimetres off there.
- Guesses: all of it is from the ground plan, none of it from a photograph.
- Test: `tools/test-inverloch-moorooka-kerbs.mjs` (low across every driveway, whole beside it, the foot under the road, no more to draw).

## Moorooka: the clean-up (25 December 2026)

Job 11 of the plan Ash asked for on 24 December: nothing built twice, sunk in the paving or poking up through it. `town3d/moorooka-tidy.mjs` leaves out what
was there twice, lays paving on the ground, and redraws three things. `tools/flicker/doubles.js moorooka` went from 16 to 8 and `tools/flicker/poke.js moorooka
<site> medium` from 993 places to 853, leaving out kerbs. What's left is in the last bullet.

- **poke.js was counting lawn that isn't there.** Moorooka's ground is drawn from every second or fourth point where you aren't, and it read that: 3,806 places,
  most of them clear once you walked up. It reads the whole ground now.
- **Eight buildings were in the survey twice:** a grey one, then the same one 5 to 10 cm bigger, in its own colours. `gone` leaves out the first of two in a row.
  Five pairs have the same middle, so it has to go by the order. Don't take them out of `town.json`: every building after them would change colour.
- **100 back fences ran across sports grounds** (Shaftesbury Street 46, Elmes Road 35, the greens off Querrin Street 13, St Brendan's oval 6), along lot lines
  that Council's lots and zones show as one ground now. Two stray panels at 52 Helles Street are out too.
- **`T.settle(parts)` lays paving on the ground,** as `anSettle` does in Inverloch's model: anything flat the ground comes up through is cut along the ground's folds
  and lifted clear. The street fronts' drives and forecourts and Beaudesert Road's medians go through it. Put new paving in `app.html` through it as well.
- **Under the servos' canopies** the model's concrete is flat from corner to corner, so the ground came through the middle. It's drawn again just over the higher of the
  two. Where the car parks piece has laid one already it's left to that, so `moorooka-tidy.mjs` goes last in `MOO_PIECES`.
- **Beaudesert Road at Rocklea was under a hill for 160 m, both ways.** The survey has 340 m of it as one bridge, and the model drew that dead straight. `deck` lays it on
  the ground, with the tracks under its surface. In real life it's an overpass, and here the trains cross it on the level: a real one needs the land under it cut down first.
  Five street lights that stood in its lanes are hidden (`T.hideLights`).
- **Moorooka State School's pool was back to front.** From Esri's satellite picture (17 November 2025) and the survey's outline, the change rooms are the long flat roof
  at the school's end and the water's 6 m nearer to it. Guesses: the doors, the posts, how high the roof is, and the fence.
- **52 Helles Street** steps sideways three times, and the model's one ridge ran corner to corner. The walls and eaves are the survey's, and the colours are what the model gave
  it. Guesses: the hips, the windows and the front stairs.
- **In the model itself** (version 115, `tools/moorooka/tidy_model.py`; run it again if the model's rebuilt): the question `deck` answers, a lime green lid on the third wheelie bin (4 in 10 houses
  had one already, in dark green), and bins and letterboxes standing on paving, not in it.
- **What stands about** (`tools/moorooka/tidy_things.py --write`; run it again after anything adds or moves parked cars): 201 sets of bins and a letterbox stood inside cars, as the cars in the
  driveways went in after them. Each is in the nearest clear spot in its own yard.
- **Left, on purpose.** Doubles: three are number 6's balcony concept, one's a house over its own back room, and in four a verandah or a sign sits under the eaves. Pokes: the rail bed,
  the kerbs and the road's lines are drawn to win over the ground, so they don't show; the skate park's banks are meant to rise. Fairfield Road cuts into a bank south of its bridge,
  and that needs the ground changed.
- Test: `tools/test-inverloch-moorooka-tidy.mjs`.

## Moorooka: scraps out of the ground, and one driveway each (25 December 2026)

The ground pictures (`town3d/moorooka/surface/`) had bits left over from older footpaths, roads and driveways. `tools/moorooka/scraps.py` finds them by rule and takes them out: its top lists the kinds, and what it leaves. Most were at the kerb: the model turns its kerbs round a corner more tightly than the old road was drawn, so 315 of the 717 street corners had a black crescent behind the kerb.

- **After any change to `surface/`, run in this order:** `scraps.py --write` (9 minutes; a second go finds next to nothing), `one_drive.py` if it's a front on Beaudesert Road, `off_new_paving.py` (lights and trees), `cars_off_path.py`, `kerb_drops.py --write`, `tidy_things.py --write` (bins out of parked cars), `bin_night.py --write` (where the bins go on bin night), `straight_edges.py --write`, `tools/ground/lidar/ground_sync.py`, `sales.py`, `versions.py`.
- **`tools/moorooka/ground_patch.py`** is how they change a picture: a window at a time, four times finer than the pictures and read the way the game reads them, so an edge that isn't touched keeps its place.
- **Left on purpose:** pads and paths by a house's wall, patios, pool surrounds, anything with a car or a yard thing on it, car parks and yards, and the bare earth between a footpath and a kerb, which reads as a worn edge when you're standing there.
- **One driveway each on Beaudesert Road** (`tools/moorooka/one_drive.py`). 47 fronts in `MOO_LITE` still drew a slab of their own (`d`, at one end of the front or in the middle, where Street View has it, September 2026), and the ground had another beside it with the crossing. `fronts_ground.py` had settled that for the rest of the town on 20 November, but these rows have no names, so it passed them by. Its rule is kept: Street View's wins over one that was placed by rule, and in the square round the shops, where the ground was read off the aerial photo, the ground's wins. The crossings are `drawn` in `driveways.json`.
- **A front with `d` has its paving under it now.** If you move one, move its outline too.
- **`kerb_drops.py`** has two new lists: `ALSO`, seven driveways its rules can't tell (four beside a street corner, three ways in to car parks), and `NOT`, a footpath it takes for one.
- Guesses: all of it is from the ground plan. No corner was checked against a photograph. A crossing's place is Street View's "at the left", "in the middle" or "at the right", 3.1 m wide.
- Test: one more in `tools/test-inverloch-moorooka-driveways.mjs` (each of those houses has its own driveway to the kerb, painted all the way under, and no other).

## Inverloch: FoodWorks, measured off photos (25 December 2026)

Ash: "Add a bit more real detail to the foodworks". It's still in `townModelExtras` in `app.html`, so it's there even if a file doesn't arrive.

- **Where the sizes come from:** two of Rod's photos of the skate park (18 December 2026) have FoodWorks behind the fence. The photos were lined up with the skate park as it's modelled, then with each other: the
  street corner and the sign come out 10 to 20 cm apart. The corner is 7.4 m high (we had 5.5), the swell is over the porch, 15 m along, and the awning over the dock is 2.7 m deep (we had 4.4).
- **New:** the wave-roofed porch over the doors with glass down its side; the Liquor tower, square and 5 m nearer the corner; the deliveries door in the tower's side, with its sign; the wide roller door; white rods
  holding up both awnings; the taller part of the roof set back from the street.
- **Heights** are metres over `FB`, the ground by the sign. Reilly Street climbs 1.6 m along the building, so what stands on the ground goes in `foot`, and what hangs level in `body`.
- **Colours come straight off the photos** through `photo.tone`: the kit's `paint` (`inverloch-kit.mjs`), the same sums, for anything in `townModelExtras`. Give a mesh `photo.spec` and `tone`, as `body` has.
- **Solid parts:** `collision.box(x, z, yaw, width, length)` takes the whole width and length. The old ones here were given half, and turned the wrong way.
- The ute parked on the footpath at the doors was the model's own (`INV_CAR_TIDY`).
- **From Street View** (October 2025), as before: the long canopy past the porch, the fruit and vegetables on the glass, the trolleys and the skip. The photos only show the start of that canopy.
- Guesses: the porch's posts (kept clear of the doors), which windows show shelves, how far back the taller roof goes, and the yard behind the brown fence at the north end. In the photos nothing taller than a fence
  shows there, though the mapped outline goes on for 5.5 m.
- Test: `tools/test-inverloch-foodworks.mjs`.

## Inverloch: Linda and the wildlife van at Pensioners Point (25 December 2026)

Ash: "Park a copy of the wildlife van at the inlet beach, add Linda in high res vest with wildlife vest on, near it with an animal net and animal crate. Make her walk to and from the van, Leave
the yellow lights on, pensions point. Add the real buneroung logo for her business. I have authority to use this logo". It's all in `inverloch-wildlife.mjs`.

- **Where.** Pensioners Point is Point Hughes, where Venus Street meets Ramsey Boulevard (Victoria Government Gazette S20, 4 February 2015). The van's beside the car park's one lane, by the
  sandy track to the beach, where Google's 2026 satellite picture has cars parked. Guess: the exact spot. (Since 27 December 2026 that's one of the lane's parking bays: `inverloch-pensioners.mjs`.)
- **The van** is the one you drive (`townVanParts`), with its yellow lights always on. This one's only parked: the one at 11 Norman Road is still the one to drive. It's solid.
- **The logo belongs to Bunurong Wildlife Care** and isn't covered by this repository's licence. `bunurong-wildlife-care.webp` is the one on their website, packed without losing anything. Don't use it for
  anything else without asking. `dress` puts it on both front doors and a back door as part of the van's body, so the van at 11 Norman Road has it too, and so does one another player's driving.
- **Linda** is 17 pieces, about 15,000 triangles, with one 1024 by 320 picture for her vest, her face and the logo (`paintArt`). No photo of anyone was used. A name tag shows within 60 m, as the other locals' do.
- **What she does** is worked out from the clock (`routine`), so everyone sees her in the same spot: 9 s at the van, where she puts the crate down and waves, a walk to the beach, 12.6 s with the net,
  and a walk back, 76 s round. She looks at you if you're within 6 m and in front of her. To change it, change the `stage` lines: her steps are worked out again from them.
- **So she doesn't float, slide or jump:** each foot comes down once and stays there; her hips' height is worked out once for the whole way round and evened out (`sink`); the crate hangs from her hand,
  not at a set height; and the ground under her is one smooth line along each walk.
- **For the sticks:** nothing listens, fetches or loads once you're playing. Every piece is drawn once as the town opens, wherever you are, so nothing's sent to the graphics chip as you walk up. She's
  put away past 170 m.
- **The link to send** is <https://ashley-pettit.github.io/3dModels/pensioners-point/> (`local/inv/places.json`), which Ash asked for. It stands you on the verge across the
  road, 4 m back from the kerb so no passing car brings up Get in the car (it does within 5.6 m), where the van, both its logos and Linda are in view the whole way round, on a phone held upright too. New to check uses the same spot.
- Test: `tools/test-inverloch-wildlife.mjs`.
- **Her van's one to drive** (Ash, the same day: "I want to be able to drive Linda's wildlife van. A copy of the other one"). It's in `TOWN_RIDES` where `VAN` has it, after the one in Norman Road, and `install` is given no van, so
  there's only the one there. `beacon` keeps its yellow lights flashing while it's parked where she left it; they're on as you get in, and off when you get out anywhere else. Move `VAN` and you have to move the ride too (a test says so).

## Inverloch: Ramsey Boulevard's shops and the Espy's signs (25 December 2026)

Ash, with a picture of the row: "Redo these shops", and of the pub: "I don't like the position of the espy sign, I can't read it. Is this like this in reality?" It wasn't.

- **What's there** (Google Street View, October 2025, looked at and drawn by hand): from the pub south, Paradise Pizza, Mind Body Day Spa, Inverloch Fish & Chips and MK Thai. One long low building
  with a charcoal brick parapet and one pale green verandah. Hotondo Homes isn't there now: the day spa gives 2 Ramsey Boulevard on its own website, so it has that place in `inverloch-shops.mjs` too.
- **The hotel's side** is a plain cream wall, mustard at the foot, two storeys for 20 m and then one, with the sports bar's gabled porch next to the shops. The green verandah with "Esplanade Hotel
  Bistro" and "Sports Bar TAB" on it was made up. Its own sign is on A'Beckett Street, standing over the porch, square to the street. The model's was flat on the wall behind the porch's roof.
- `inverloch-ramsey.mjs`, one of the places in `inverloch-rods-list.mjs`. `globalThis.anOwnRamsey` takes out the first of `ROWS`, the flat sign and the model's awning posts along there. If the
  module can't load, the old row stays.
- **The model draws its own window displays 11 cm out from its walls,** so the shops' fronts stand 24 cm off it and the hotel's 36 cm (its wall runs up to 10 cm out of line with the shops').
- **Estimated:** where each shop starts and stops (about half a metre), heights (about 20 cm), and the sizes of the signs. The tables outside the fish shop are nearer the windows than they are in life,
  because the model's footpath is narrower. No logos, crests or artwork.
- Its signs are on the second picture, with the bottle shop's.

## Who made the artworks (25 December 2026)

Ash: "Are the pictures by the rotary clock the real ones? Can we legally add the real ones? If clicked within 2m please show the artists name", then "If any artwork around moorooka is
clicked plz credit the artist, like on the local coffee shops businesses mural".

- **No, and not without asking.** The clock's pictures were made up. The real ones are eight glass tile murals made from local artists' paintings. Section 65 of the Copyright Act lets you
  draw a sculpture or a work of craft that's always on show in public; [Arts Law](https://www.artslaw.com.au/art-law/entry/without-my-permission-photographing-public-sculptures/) says it doesn't
  cover paintings, murals or mosaics. So a real one needs its artist's yes, in writing. If one comes, put its picture in that cell of `W.invArt`.
- **Eight of our own.** One on each side of each block (there were four, the same on both sides), on the real eight subjects, laid out differently. One 1024 by 512 sheet, one draw where there were four.
  Which is where: Google's photo of February 2026 (the side to the corner) and [Melbourne Playgrounds](https://www.melbourneplaygrounds.com.au/inverloch-ceramic-murals) (the other side).
- **The card** (`artworks.mjs`): tap one from within 4 m (`NEAR`) on foot. It was 2 m for a day (Ash, 26 December 2026: "Increase click distance on artworks by approx x2 that credit the artist"), and the card goes once you're 7 m off (`LEAVE`). It's asked by Explore's own click and tap (`onWho`), as the for sale signs are, and adds no listener. Each entry has the page its name came from.
  Inverloch: the eight, The Local, Serious Surf Stuff's lane, the Community House, the skate park, the Birdseat, the environment centre's wall. Moorooka: the signal box outside 139 Beaudesert Road, and the five below.
- **The environment centre** (Ash: "Environment centre: the tree, fish and flower pieces have no credit yet", "Do"): they're one work, the Mangrove Mural, by students with art teacher Sarah Reark.
  [Melbourne Playgrounds](https://www.melbourneplaygrounds.com.au/bass-coast-shire-street-and-public-art) names them, with a photo of this wall.
- **Moorooka's other painted boxes** (`moorooka-boxes.mjs`, one of `MOO_PIECES`): Welcome to Moo-Roo-Car (Maureen Young), Mooroonga Magic Mile (Sarah Sparks and Tom Hilton), The Joy of Reading
  (Susie Szylkarski and family), Mooroonga Magic (Sarah Sparks) and Ironbark in Bloom (Annica Malmkvist). The names are from [Artforce Brisbane](https://artforcebrisbane.com.au/). Each stands where two or
  three Street View pictures' bearings cross: September 2026, but June 2022 and October 2024 for the ironbark one, as nothing newer shows it. The pictures are our own. A piece gives its artworks back as `art`.
- **Cafes:** no mural with a named artist was found on one in Moorooka. If there is one, put it in `MOOROOKA`.
- Tests: `tools/test-inverloch-artworks.mjs`, `tools/test-inverloch-moorooka-boxes.mjs`.

## Inverloch: opening with less memory (25 December 2026)

Ash: "crash during load on iOS". His iPhone sent ten crash notes between 7:45 am and 12:45 pm that day, as Inverloch opened on Ultra standard, High and Medium, in Safari and in Edge. No error and no lost graphics: the page ran out of
memory. Weighed on Ultra standard at phone size with the graphics left out (an iPhone keeps those in another process, but counts them against the page all the same) (`node tools/memory/opening.cjs`, the middle of three):

| | before | now |
|---|---:|---:|
| the most, just before you're in | 2,432 MB | 1,998 MB |
| 15 s after | 1,341 | 1,082 |

What's really in use as the last pieces go in, after a forced clean-up in Chrome, went from 470 MB to 240. An iPhone's browser clears up late, so the most comes down by less than that.

**What's using it**, once you're in, at phone size on Ultra standard, in MB (Chrome, which can say what's what):

| | before | now |
|---|---:|---:|
| in the page: JavaScript | 235 | 152 |
| in the page: lists of numbers, mostly shapes | 280 | 120 |
| pictures drawn for signs | 119 | 35 |
| on the graphics chip: pictures | 207 | 242 |
| on the graphics chip: shapes | 89 | 201 |
| all of it | 930 | 750 |

The shapes on the graphics chip are the whole town's now, not only what you'd looked at: before, they went across as you turned round, and got to about the same once you'd walked the town.

**Nothing grows as you play.** Four laps of the town on foot, past everything: JavaScript 151 MB then 154, and every other figure the same after the first lap. Started again four times in the same page, the old town
goes each time (`reopen.cjs`). **One thing did stay:** leave Inverloch with the X and all of it was kept until you opened another town, through one button, the tide panel's
Real tide (`bsTownTideNow`), whose press could see the town. It's in `TOWN_LEFT_ON` now, with the leave question and the flood notice, so it goes as the town closes.

**What it was.** All of it was finished with, and all of it was kept:

- **A second copy of every piece** (`log` in `townModelPair`), so it could be laid again in a sharper town: 76 MB of shapes, and the signs' pictures. Inverloch on a phone never makes a second town, nor does a level that's
  fixed (`single`), so nothing's kept there now. A computer on Auto still keeps it and still swaps up to High.
- **The lists the places were gathered in**, about 70 MB: `inverloch-kit.mjs` (43 with Safari's engine), streets, A'Beckett Street's top end, the estate, the Post Office corner, Williams Street and the open house empty theirs now.
- **Shapes and pictures the graphics chip already had, or hadn't been sent yet.** The model lets go of a shape's lists when it's first drawn, so what's behind you kept its own, about 95 MB. Now, while the loading screen's up,
  each piece is sent as it's added (`letGo`): shapes about 8 MB at a time, in a pass that paints nothing, and a sign's picture as it comes, with only its size kept (120 MB).

**Keep in mind**

- **Nothing's sent early once the loading screen's gone.** From then on a piece goes when you first look its way, as before: nothing heavy in the middle of a game.
- **Don't draw on a picture you've handed over.** Make a new piece. Setting `needsUpdate` on one that's been let go says so in the console and leaves the sign as it was.
- **It's by itself, for the sticks.** Moorooka's signs let go once drawn (#1194) was one of the six updates that came out on 14 December, when a stick dropped. This is the same idea, done before you're playing instead of during.
  Not confirmed on Ash's iPhone yet: **if a stick drops in Inverloch and not in Moorooka, take this out first.** If it drops in both, look at the sticks' own change that went live minutes before it (#1502).
- Pausing between the big pieces so the browser could clean up was tried and dropped: 46 pictures that wait for the town to open never went up, and it saved no more than this does.
- The town's the same: every triangle and picture was compared with the version before, at phone size on Medium and Ultra standard.
- Tests: `tools/test-inverloch-lighter-load.mjs`.

## Moorooka: what's using the memory, and closed towns that stayed (25 December 2026)

Ash: "do a memory check of moorooka. What is using memory ... Look for memory leaks". Weighed in Chrome and in Safari's engine on Linux, with no graphics chip, never on his iPhone. The whole of it
was in the pull request that added this.

- **A town that starts again used to keep the whole old one** (Settings > Reopen, or a phone taking its graphics back): about 600 MB more each time at phone size, and it never stopped. `townLetGo`, at the end of
  `townModelOff`, now takes the town's things off Explore's own buttons, `BS`, `BS.fly` and `window`. **Put something of a town's on any of those and it has to come off there, or in that part's own `dispose`**: one
  leftover button is enough to hold all of it, because its press can see the whole town.
- **To check:** `node tools/memory/reopen.cjs webkit` and `chromium` (how is at the top of the file). It opens a town, starts it again in the same page and ends with an error if the old one's still held.
  Then it leaves with the X and looks again. Try both: they don't let go of the same things, and with Safari's go to five or six times, as a small leak doesn't show in one. `tools/test-inverloch-moorooka-closing.mjs`
  looks at the code for the same.
- **Chrome still kept the first one of the page** after that, about 550 MB, once. The list of things Moorooka's model can do had a getter in it (`get floodDrop()`), added on top of a copy of another list, and
  Chrome hangs on to the first getter it sees there. `tools/memory/let_go.py` makes it a plain thing (run it again after a rebuild). So no getters in what a model hands over.
- **Leaving with the X kept it too**, for as long as the page you pick the next town from was up: the chat box's keys, the controls' × and what the model asks as it's built (`anRails` and the like) could all
  still see it. They're in `TOWN_LEFT_ON` and `TOWN_ASKED` in `app.html`: add a button or a question to a town and it goes in there (a test says which one's missing). That page at phone size: 1,156 MB down
  to 404 in Chrome, 1,305 down to 716 in Safari's engine.
- **Safari's engine kept the painted signs of every town after the first**, though nothing could see them: about 200 MB more each time Moorooka started again (1,922 MB at first, 2,924 after five). Chrome
  doesn't, and nor does Safari's engine on a plain page with 300 painted pictures, so why isn't known. `townModelPair` empties them as Moorooka closes, by making them 0 wide: 1,816 MB at first, 2,204 after five
  and 2,156 after six. **A picture that the next town uses again has to say so** (`canvas.kept = true`, as the workshops' stripes do) or it comes out blank; `reopen.cjs` looks for that. Inverloch and Logan don't
  do it: some of theirs belong to the weather's own scene, which stays.
- **What's big**, at phone size on Medium, once you've been to a dozen places: 755 MB on the graphics chip. Ground pictures near you and close up 181, shop signs, windows and doors 170, houses 146,
  Beaudesert Road's shops and the Square 104, schools, station, clubs and playgrounds 32, kerbs 26, fences 21, the Magic Mile's car yards 18, everything else 57. Beside it, in the page: 223 MB of the pictures
  signs were painted on, kept after the chip has its own copy, 101 MB of lists of numbers, and 100 MB of everything else in JavaScript. High standard on a phone is 800 on the chip, High on a computer 920.
- **The second copy of what the app adds** (shops, signs, people, cars: 60 of those 101 MB) is there to put it all into another model when the graphics change. A phone never builds another one in Moorooka or
  Logan once you're playing, so there it's let go of behind the loading screen (`keeping` and `forget` in `townModelPair`), which saves about 50 MB. Computers and Inverloch keep theirs. If a phone is ever to change
  model mid-game again, it needs the copy back. Test: `tools/test-inverloch-moorooka-copies.mjs`.
- **Nothing grew** walking and driving round those dozen places six times, getting in and out of 15 cars, planes and helicopters, opening and shutting the menus 20 times and the shops' cards 120, changing the
  graphics back and forth, or going to Inverloch and back three times. The ground pictures stop at 181 MB on Medium and 224 on High (`slots` and
  `keep`), and the small lists of streets that cars and footpaths make as they need them stop at the number of streets.

## Moorooka: a lag scan, and less to draw (25 December 2026)

Ash: "Moorooka a needs lag scan and improvements, maybe slightly lighter designs". Counted at phone size on Medium, looking four ways from 16 places (the shops, the Magic Mile, the station, the schools, the skate park, a house
street), in a test browser with no graphics chip, never on his iPhone.

- **What was wrong:** half of all that was drawn was what the app adds, 660,000 triangles a frame wherever you stood. The Magic Mile's 390 cars for sale were one piece of 165,700 triangles over 1.3 km, so they were drawn from everywhere
  in Moorooka, and again for the sun's shadows; four more pieces ran from end to end of the suburb, 130,000 between them. The draw distance (app.html's "Lighter Moorooka") leaves alone anything over 420 m across, so it never touched them.
- **Blocks** (`tools/moorooka/blocks.py`, model `?v=118`): each big piece is drawn as blocks, so what's behind you isn't. Inverloch's blocks have shapes of their own; **these all read one copy**, each a run of the same list, so everything still goes to
  the graphics chip at once as the town opens, and nothing new is sent as you walk or turn. **A tool that reads a mesh's triangles has to keep to `geometry.userData.anRun`** or it sees them once for every block (`tools/flicker` and `open_town.cjs` do).
- **What's too small to see isn't drawn:** in a block, what would be under about a dot tall; and a whole piece (a sign, a window) under a dot and a half across. Its picture still goes to the graphics card when it did.
- **Small things throw no shadow**, as in Inverloch: under 70 cm, or within 40 cm of the ground. Not thin ones too, as there: the spiky plants down Beaudesert Road are all thin leaves. *High with high quality shadows* keeps them all.
  A parked car's shadow is its body's and its glass's, not its trim's.
- **See-through panes** were drawn twice, and three.js looked their shader up again both times, every frame. Once now (`forceSinglePass`).
- **What never moves** (houses, trees, kerbs, fences, what the app adds) isn't worked out again every frame.
- **Lighter cars** (`townCarTrim`): cars that only stand there, and the traffic, have a bench for each row of seats, no dials, and no tread up inside the wheel arch. The outside is the same, and one you drive is whole.

| phone size, average of 32 views | before | now |
|---|---|---|
| Low: triangles a frame | 671,000 | 418,000 |
| Medium (with shadows) | 1,215,000 | 681,000 |
| Medium, the heaviest view | 1,598,000 | 966,000 |
| High (with shadows) | 1,588,000 | 1,045,000 |
| Medium: pieces drawn a frame | 219 | 218 |
| Medium: the page's own work to draw a frame, slow test machine | 1.9 ms | 1.4 to 1.75 ms |
| shapes kept in the page's memory | 286 MB | 282 MB |

Sorting it all into blocks takes under a second of a 33 second opening in the slow test browser.

Pictures of 24 places before and after are the same but for what moves. No listener, no picture and nothing loaded or sent mid-game. Test: `tools/test-inverloch-moorooka-blocks.mjs`.
**Not confirmed on his iPhone yet: if the stick drops in Moorooka after this goes live, take this out first.**

## Inverloch: Rod's Christmas afternoon list (25 December 2026)

Rod's messages to Ash that day; Ash: "Action rods requests and feedback on WhatsApp".

- **Thompson Reserve is a cricket ground** (`inverloch-thompson.mjs`). "Use to play cricket & soccer, not football. Cricket pitch is 22m long and inline with the existing goal posts. There are no football goal posts." OpenStreetMap has it
  as a footy oval, so the model gave it posts, a centre square and 50 m arcs. It's `cricket` in `town.json` now, which the model draws nothing for. The pitch is where Esri's aerial shows it, and runs as it does there, 11 degrees off the
  old posts' line. After a change to `town.json` like this one, the kerbs' plan needs its stamp: `tools/ground/inverloch/restamp.py`. Not there: soccer goals (none in the aerial), the practice nets (#970, on hold) and the real rooms.
- **Rescue 31 goes up and down with the tide** (`C.settleBoat`). She was put on the water as the town opened, before the real tide was worked out, and stayed at that height. Now she's put back on it each time the water's moved (every few
  minutes, never under a thumb, or as you slide it), unless somebody's in her.
- **Paperplay's old name board:** the town puts a plain board up for every shop on its list that has no front of its own (`replacedSigns`). The fronts between TerryWhite and Paperplay went into `inverloch-arcade-front.mjs` that morning and only
  Homes & Acreage's was taken off the list, so Paperplay's hung over the kerb. **When a shop's front moves out to a file, add its name there.**
- **For sale signs: one link** (`LINK_ONLY`). "Suggest you not allow multiple ways for use to contact the agent or see more listing details ... Just a simple link to their website listing". Inverloch's cards have Open the listing at the top, and no
  Call, Text, Email or Website. Moorooka's keep theirs, which Ash asked for separately.

## Inverloch Airfield, and the plane on it (26 December 2026)

Rod, 25 December 2026: "Perhaps the Plane could be based here? An old airfield, no longer used as far as I know", with the airport's page (YIVE). Ash said yes.

- **`inverloch-airfield.mjs`** draws the strip: mown grass 1,099 m long and 59 m wide between two wire fences, the paler worn line down it, and the track to the hangar, which the town already had standing in a bare paddock. It's a place on Rod's list
  (`inverloch-rods-list.mjs`). It was measured off Esri's aerial (Vantor, 23 February 2025), good to about 5 m; the airport lists' position is on it. No windsock, markers or sign: none show in the aerial. The second cleared strip running off to the
  north-west isn't drawn.
- **The plane** (`TOWN_RIDES.inv` in `app.html`) stands where the track meets the strip, pointing west, at (668, -2703.5). With only forward held it's off the ground in about 220 m and 8 m over the west fence. It's 1.5 km further from the shops than the
  paddock was, so it's one to go to from the list or the map, not to walk to.
- To try a plane in a script: `C.getIn({ plane: P, distance: 0 })`. Passing it as `own` says yes and puts you in nothing.

## Inverloch Police Station (26 December 2026)

From six photos Rod took on 18 December, which were in the first big zip he sent ("Inverloch landmark photos") all along. It was a plain grey house, with a first go at the paths and the sign in front of it.

- **`inverloch-police.mjs`**, a place on Rod's list. Four of the photos were lined up together (a pixel or two over in 1600), then the walls, windows and roofs read off them. Its own measure: `a` east along the front, `b` back from the street, from the
  cream corner by the foyer. An aerial (Esri, Vantor) gave the back block's length, about 8.5 m, which the photos don't show.
- **The curved roof** (`ARC`) is one sheet: a curve along its front edge, 2.45 m out, down to the straight eave of the main roof behind.
- **Left out on purpose:** the aerials, cameras, outside lights, locks, and what's behind the gate, which is only paving. The glass is dark and there's nothing inside. The badge on the sign by the door is a plain star, not Victoria Police's.
- **Guesses:** the windows behind the hedge on the west side, the far ends of the blue block, and the plants' exact spots.
- **The plain house** was one of the town's packed ones (`houses`), so clearing the ground it stood on takes it out; `gone` is only for the ones in `buildings`.
- **`police-public-forecourt.mjs`** (off pictures of 2014) isn't loaded any more: its path, planting, sign and poles are drawn here, where the photos have them. The beta still uses it.
- **Next door:** the school's paling fence stopped across the station's drive, and two of its bushes stood in it. The fence now ends at the boundary. The real boundary is about 4 m further east, so the drive is that much narrower here.
- **The bus shelter** moved 5 m west (`bayview-coach-shelters.md`).

## Inverloch: Anderson Inlet (26 December 2026)

Ash: "More detail to the inlet in Inverloch plz". (He meant the business, The Inlet, which has its own section. He'd seen this by then: "It's good you are doing this so keep going".) The
inlet was a flat grey basin with a few smooth lumps in it.

- **The ground.** Its channels, sandbanks, spit and dry sand are redrawn in `height.png`, `ground.webp` and `ground-2k.webp` from 42 satellite passes and the port's depth survey. Where each part
  comes from, and what's by eye, is in `tools/inverloch/inlet/README.md`. The blue in `height.png` is how open to the sea a spot is: the bar's is now where the passes show white water, so that's
  where the surf breaks.
- **How it's drawn from near by** is `apply_inlet` in `tools/lidar/model_lidar.py`: ripples and sand waves on sand the tide covers, water lying in the hollows, a shine along the edge, a line of weed at
  the top of the tide, greener and clearer water up the inlet, and light moving on the bottom in the shallows. They're in the two shaders that drew it before, so nothing is fetched or made mid-game.
- **Ayr Creek's lagoon** is a second piece of the sea's own shader (`water-lagoon`), held at 0.86 m whatever the tide does. A tide higher than that covers it. Its edge, its colours and which end is deep are off the satellite pass of
  22 December 2026 (`tools/inverloch/inlet/lagoon.py`): it was brown, and Ash said it "looks a little too much like poo". The line of weed that the tide leaves is kept off its edge, where it made brown blotches.
- **What's on it** is `town3d/inverloch-estuary.mjs`: the port's 18 buoys, the birds and the dune grass, all copies of small shapes in the townspeople's material. The birds follow the
  water's edge (`edge`), and the small ones fly to their other spot when you come close.
- **Its triangles**, counted on 27 December 2026 (Ash: "how many trianlges being used for andersons inlet. i may have accidentally gotten you to make it too detailed"), shadows and all: from the foreshore, about 42,000 of the
  964,000 a phone draws on Medium, and 49,000 of 1.87 million on a computer's High. The most is in the mangroves out east, 224,000 of 810,000 on a phone, and that's still less than half of what A'Beckett Street draws. The ground
  has none of them: its squares are the ones it had. About half of the foreshore's were small birds nowhere near you: all 142 were drawn (20,732 triangles) whenever any one flock was close. Now only the flocks near you are (`gather`): they move up to the front
  of the same three shapes, so there's no new shape or picture, and going up to a flock sends its colours (under 2 KB) and nothing else.
- **The effects are in full on Ultra only** (Ash, the same day: "lighten the effects on anything other than ultra"): `apply_inlet_light` in `tools/lidar/model_lidar.py`, by a word the ground and the water are built with (`INLET_FULL`), on both Ultras. On Low,
  Medium and High the sand waves and ripples take one look at the noise, not five, and the waves fade out sooner. The light moving on the bottom and the wind's ripples on dry sand aren't there, the weed takes one look, not two, and the lagoon has one roughness all over. The
  colours, the wet shine, the surf and the banks are the same everywhere. Low and Medium change in place, so they have to stay the same as each other here. It saves about 3% of what the ground and the water cost for each dot on the screen
  (timed without a graphics chip, the two on one page in turns: 2 to 3.5% at the inlet, half a per cent in the street): these were never the heavy part.
- **The trees**: 5,689 more in `town.json`, and four that now stood in water taken out (51,517 in all).
- **The boats at anchor**: eight, in the port's mooring area east of the jetty. There were sixteen, most of them in the channel west of it.
- Two teepees (`INV_TEEPEES`) moved up onto dry sand: the water reaches where they were.

If a stick drops in Inverloch and not in the other towns, take out in this order: `T.estuary` (one line in `app.html`), then `apply_inlet`'s sand (the block after "sand the tide covers and leaves").
Neither listens to anything or changes the page, and neither is confirmed on Ash's iPhone yet.

## Inverloch: the three Inverloch Prime signs (26 December 2026)

Ash, of the empty block beside Inlet Fish & Chips: "In this vacant block of land I want a three nicely styled signs that I can click on", then "Make sure this is an on demand load only, it show show a spinner if pressed".

- **What's on them:** *What fun things can I do in Inverloch Prime?* (the plane, the helicopter, the drone, the pigeon, the seagull, the three motorbikes and the Qantassaurus, then the silly ones: the possum, the kangaroo, the dolphin, the race and the T-rex, each a button that puts you beside it.
  The seagull, the bikes, the kangaroo and the dolphin went in later the same day, when Ash said yes to them);
  *Learn about Inverloch Prime* (the video, a tour that flashes each button and says what it does, and a form to tell the team what you think); and *What are some interesting places around Inverloch?* (the start card's six, then fourteen more, to
  read about or go to). The fourteen aren't on the start card: he asked for that.
- **Two files.** `inverloch-prime-signs.mjs` comes with the town: the boards, their one picture (576 px wide on a phone, 1024 on a computer), one extra draw, the taps and an empty card with a spinner. `inverloch-prime-menu.mjs` is everything they
  open. It's fetched the first time one's pressed, its pictures (`prime/`) as they come into view, and the card is emptied when it shuts. So nothing new loads or draws as you walk about, and nothing opens while a thumb's on a stick.
- **The boards** (`build`) are made with the kit the places on Rod's list share, so the posts, the garden, the path and the little plane, "i" and pin on top cost no draws. Only the faces are the module's own.
- **A tap** within 14 m of a sign (`NEAR`, so from the footpath) opens it, by Explore's own click and tap (`onWho`); from further off it walks you up to it (`clickGo`). `T.prime.open("places", "the-glade")` opens a page from anywhere.
- **Where you're put:** each ride is asked where it is now (`T.car.ridesNow()`), not where it started, and you stand beside it on the first clear side (`beside`). `T.prime` stays shut in a race and in a vehicle.
- **The animals you can be** (`wild` in `FUN`) go the way Go to does it: brought home first if somebody's left one somewhere (`T.car.bring`), and you stand where `INV_ANIMALS` in `app.html` says. If somebody else is being it, or the animals are switched
  off, you stay where you are and it says it isn't about right now. The same for a motorbike that isn't there (`must`).
- **The words** on a place are from the pages it lists. Eight are the same words as the "Tap to read" signs (`inverloch-landmarks.mjs`), so change them there. Raise the `?v=` on it in both `app.html` and `inverloch-prime-menu.mjs`: a test says so if they differ.
- **The pictures** are taken in the town by `node tools/inverloch/sign_pictures.cjs`. Take one again when its place changes, and raise the `?v=` on it. The T-rex's and the dolphin's were taken by hand.
- **The tour** flashes the real buttons (`steps`). If a button's renamed or moved it follows it; one that isn't on the screen is left out. It opens Go to for You drive, Autodrive and Jump, without bringing a phone's keyboard up.
- **Feedback** goes to Ash as a letter in the town's mail, starting "Compliment:", "Complaint:" or "Request:". He sees what's come in under the form. It isn't private, and the form says so.
- **The video** (`prime/inverloch-prime.mp4`, 15 MB: Ash's "Inverloch Prime v6 - small", taken from 60 to 30 pictures a second) isn't fetched until Watch the video is pressed. Its index is at the front of the file, so it plays as it comes, with a
  spinner while it's waiting. The town's own sounds stop while it's on (`T.snd.quiet`) and the rest of it isn't fetched once you leave it (`P.leave`). For a new one: `ffmpeg -i new.mp4 -r 30 -c:v libx264 -crf 27 -g 90 -c:a copy -movflags +faststart`, a
  picture of its first frame beside it, and raise both `?v=` in `VIDEO`.
- On a computer, a click that both handed the mouse to the view and opened a card left you unable to click the card (the for sale signs had it too): the mouse is let go again now (`F.on.lockChange`).

Tests: `tools/test-inverloch-prime-signs.mjs`.

## Inverloch: talk to Linda (26 December 2026)

Ash: "I want to be able to talk to Linda", then, once it was live, "more generic information like call wildlife vic if you find hurt animals": an answer about one kind of animal could be wrong out of context.

- **Tap her** within 11 m (`NEAR`) and she stops, turns to you and says to call Wildlife Victoria if you find a hurt animal; from further off a tap walks you up to her, she waits for you, and the chat starts when you get there. The view turns to her, and on a phone tips down
  a little, so she's in the space over the card; it's put back when you've finished.
- **Three files.** `inverloch-linda.mjs` comes with the town: the taps, and an empty card with a spinner. `inverloch-linda-says.mjs` is what she says, fetched the first time you talk to her. `inverloch-wildlife.mjs` is Linda herself: `T.wildlife.hold(true)` stops her
  (`standing`, a pose with both feet down, eased in and out by `between`) and `hold(false)` sends her on her way. Only you see her stop. She goes on from where she'd got to, a third quicker, till she's back where everyone else sees her.
- **What she can say: general tips only.** Who to call, and what's right whatever you've found. No facts about an animal, no numbers, and nothing you'd do for some animals and not others. She had sixteen answers about wombats, plovers and the rest for an hour; don't bring them
  back or add to these without asking Ash. A test checks for animals' names and numbers.
- **A website is the only way she gives to get in touch** (Ash: "She should not give contact details other than a website"): Wildlife Victoria's emergency page, which has their number at the top, and Bunurong Wildlife Care's. No phone numbers, emails or addresses. A test checks
  that too.

| What you can ask | What she says | In line with |
|---|---|---|
| What if I find a hurt animal? (she starts with this) | If you find a sick or hurt wild animal, call Wildlife Victoria. The number's on their website, and they'll tell you what to do. | <https://wildlifevictoria.org.au/report-a-wildlife-emergency/> |
| Should I pick up a hurt animal? | Call Wildlife Victoria first, and do what they say. Until then, stay back, keep pets away, and don't give it food or water. | <https://www.wildlife.vic.gov.au/__data/assets/pdf_file/0031/710878/Living-with-Wildlife-Sick-or-Injured-Wildlife.pdf> |
| How can I help wildlife? | Slow down on the road, keep your dog on a lead, and put your rubbish in a bin. Watch wild animals from a distance, and don't feed them. | <https://wildlifevictoria.org.au/learn/cause-of-injury-post/driving-and-wildlife/>, <https://www.wildlife.vic.gov.au/protecting-wildlife/protecting-wildlife> |
| Where can I find out more? | Bunurong Wildlife Care's website is a good place to start. | <https://bunurongwildlifecare.au/> |

Tests: `tools/test-inverloch-linda.mjs`, and `tools/test-inverloch-wildlife.mjs` for how she stops.

## Inverloch: what each real estate agent is selling (26 December 2026)

Ash: "If I click a real estate business in Inverloch show a prompt, what houses is variable selling in Inverloch, if pressed go to sky view showing only their properties", and "Make sure this is an on demand load only, it show show a spinner if pressed".

- **The question** is on the card of each real estate office (`k: "Real estate"` in `inverloch-shops.mjs`), with a pin in the colours its homes have. `P.homesOf` in `inverloch-sales.mjs` finds their homes by the office's name, or its `sells` where the list calls it
  something else (Ray White Inverloch is "Ray White"). An office with none on the list, such as Alex Scott & Staff, gets a line saying so and the day the list was read.
- **Pressed**, it fetches `inverloch-agent-homes.mjs`, with a spinner where the pin was, then goes to Sky view the usual way (`T.toMode`), so your player stays at the office. The view stops where all of their pins fit between the buttons and the sticks, or the keys
  list on a computer. North's at the top, but on a phone held upright it looks along the town instead, or it'd be twice as high. Over 3 km up it leaves out up to one home in seven, the furthest off, and the bar says how many.
- **Only theirs:** `P.just("Barry Plant")` puts everyone else's pins away, the What's on calendars rest (`T.whatson.rest`, which doesn't change what you've picked in Layers) and the town's floating names are hidden, as one can cover a pin. A tap on a pin opens its
  listing as ever. The bar's ×, On foot, or For sale in Layers ends it, and it's all back as it was.
- **Moorooka's do it too** (27 December 2026, Ash: "Add anything missing to moorooka prime"): `homes` goes to both towns in `app.html`. Three of its five offices have homes on the list, Atlas on School Road (8), Ray White on Tarragindi Road and REMAX on Currey Avenue, each called what its
  homes are listed under in `moorooka-shops.mjs`. The other two, both in Tarragindi, say they've none. Harcourts, Place and the rest have no office in the model.

Tests: `tools/test-inverloch-agent-homes.mjs`.

## Inverloch: bin night (26 December 2026)

Number 8 on the ideas list, which Ash picked: "Bin night (0 MB): the right lids at the kerb each week, using the bins already there".

- **Out for two days, in both towns** (Ash, 27 December 2026: "in Inverloch and moorooka I want the bins out on bin day and the day before. On the day of after 8am, fold the lid back"). All of the day before and all of the day, by the
  town's own clock, not the time of day you've set. From 8 am on the day the lids hang down the back, on the house's side, and you can see in. The other five days they're in: in Inverloch that means there are none, in Moorooka they're
  beside the houses. It's decided as the town opens, so one that's left open past midnight or 8 am changes the next time.
- **To see it on any day,** put `?bins=out` or `?bins=emptied` on the end of either town's address. In Moorooka you can also tap a bin: Put the bins out, then Empty them.
- **One bin for both towns:** `draw` in `inverloch-bins.mjs`, 28 triangles shut and 48 with its lid back. The models ask for it as `globalThis.anBinDraw` (`apply_binlids` in `tools/lidar/model_lidar.py`, `LIDS` in `tools/moorooka/bin_model.py`).
- **Which go out** is in `inverloch-bins.mjs`, off Bass Coast Shire's bin calendar for Zone 2, September 2026 to August 2027. All of Inverloch is picked up on Wednesdays: the green lid (food and garden) every week, the red (landfill) one week and
  the yellow (recycling) the next, and the yellow every week for four weeks of summer. The calendar's own dates are in `tools/test-inverloch-bins.mjs`, which checks the rule against every one of them. It goes by the day in Inverloch, wherever you play from.
- **The model leaves the others out** (`apply_binweek` in `tools/lidar/model_lidar.py`): it asks `globalThis.anBinOut(lid)` as it's built, so nothing is made and then hidden. Two of each set of three are out most weeks, 184 bins, and none for five days of the seven.
  A sharper model swapped in later asks the same. Each bin has its lid at the end of its line in `anStood`; a letterbox has none.
- **Tap a bin** within 5 m and a card in the shops' style has the next four pick ups and a link to the council's calendar. Further off, a tap walks you up to it. It comes through Explore's own taps (`F.on.clickGo`), so there's no new listener.
- **Every September:** the council puts out a new calendar. `inverloch-bins.mjs` says at the top which four things to change. Until then the card says that weeks past August 2027 are a guess.

## Inverloch: animals to be, and animals about (26 December 2026)

Ash, the same night: "Add a few more things I can control in Inverloch. A kangaroo (make sure doesn't feel like a car), A dolphin - extra fast if going underwater uses too much memory keep super light or just skim surface,
Seagull, add a few sporadically around. Very light for the automatic ones. Make one controllable on the ground. Near surf beach. Add a couple more koalas around Inverloch - uncontrollable. Sporadic. Same a few random wombats -
sporadic only. Move the drone away from 11 Norman Rd, somewhere near city, same for helicopter".

- **`inverloch-animals.mjs`** has all of it: the shapes, how each moves, the sounds, and the ones that look after themselves. No pictures, no shaders, no listeners, nothing fetched. Each animal is one mesh with its colours in its corners, bent on
  bones worked out here and written over the same lists each frame: about 0.1 ms on the test computer, which has no graphics chip. Loaded with the town and made behind the loading screen.
- **The ones you can be** are on `INV_ANIMALS` (`TOWN_RIDES.inv.animals`) in `app.html`, and `townCar` runs them (`zoo`, `an`): the kangaroo on The Glade's lawn, the dolphin off the end of the fishing jetty, the gull on the surf beach. They're in Go to,
  which stands you facing them (`look`), and brings one home first if somebody's left it somewhere (`beast`, `C.bring`). Left alone, each goes home once you're 150 m off.
- **Why the kangaroo isn't a car.** It goes where the stick points from the first push, sideways and back too, and turns its body to suit. It has no throttle and no steering, only hops: two a second, longer the further you push, its feet still while
  they're down. In the air it can only turn a little, so it changes direction as it lands. A light push and it walks on its hands and tail. The view doesn't sit behind it (`K.free`): it stays the way you left it and comes round slowly after 1.5 s.
  It hops over a low wall by itself, a big jump gets it on to a car, a house stops it, and it wades to 70 cm.
- **The dolphin** goes 150 km/h (Shift, 200). It skims: its back out, small leaps by itself when it's going well, a big one on Leap. Dive takes it 1 m down at most, so the view stays above and there's nothing to draw under there. It bends away from
  the shallows by itself (`shoal`, 75 cm), and won't leap with a deck over it. Its foam is one mesh, 28 drops and 210 dabs.
- **The gull** walks until you hold Flap. It glides about 13 m for each metre it comes down, sits on the water, and lands on roofs.
- **Getting out** puts you beside it, or on the nearest dry, clear spot when that's out at sea (`landfall`).
- **The others in town** see which animal you are, moving: the message is the same length as before (`k` is roo, dolphin or gull), and each phone works the hops, tail beats and wing beats out for itself. An older copy of the page shows them as walking.
- **The ones about**: 7 gulls, 3 koalas and 3 wombats a day, out of 14, 11 and 10 spots (`SPOTS`), shuffled by the date, so they're the same for everyone. The first on each list is there every day: a gull on the surf beach, a koala in a gum at The
  Glade, a wombat behind the surf club. Only the ones within about 100 m are drawn or moved. The gulls wander, peck, and fly off to somewhere dry and off the road when you come within 3 m. The wombats' round goes by the clock.
- **A koala needs its tree.** Each is on a gum the town's list has (`town.json`, kind 1), at least 26 m from a main road: nearer than that, the model draws another, leaning gum close up and the koala would hang in the air. If somebody clears the tree
  with the pencil, the koala goes with it.
- **The helicopter** is on the grass behind The Hub, by the oval, about 140 m from the clock; **the drone** and its remote are on the lawn out the front of The Hub. Both were at 11 Norman Road, 1.6 km out. The animal behind the house there stays
  (`INV_CRITTER`: it used to go by where the helicopter stood). The helicopter's hull had each piece's end lying on the next one's inside it, which the flicker check found; it's only closed at the nose and tail now, in every town.
- **To leave them out:** Settings, Explore's parts (Ash's), "Inverloch's kangaroo, dolphin, gulls, koalas and wombats", then open the town again. Nothing here listens for a touch, changes the page under a thumb, or loads or makes anything new once you're
  playing, but it's a little more to do each frame near them, and it isn't confirmed on Ash's iPhone yet. **If a stick drops in Inverloch and not in the other towns**, read the stick log first (CLAUDE.md); if it points to a busy page, turn this off
  there before taking any code out.
- `tools/test-inverloch-animals.mjs` checks how each moves (the hops, a right angle in about a second, never aground, never up through a jetty), that the spots are off the streets and the koalas' trees are real, and that nothing's drawn for the ones
  that are far away.
## Inverloch: the RACV's tennis courts and grounds, and the tennis club (26 December 2026)

Ash: "Tennis courts are RACV are bad" (the RACV resort's). They were white lines on a blurred patch of the photo from the air, over land that fell 2.9 m from one corner to the other, so the lines and nets ran up and down
with it, and nothing stood round them. The tennis club off Pier Road was the same, six times over, so that's done as well.

- **`inverloch-tennis.mjs`** draws both. It's a place on Rod's list (`inverloch-rods-list.mjs`), so it shares that list's pictures and patterns and adds no draws. Lines and nets are the size the rules lay down, the
  lines 2 cm wider so a phone can show them.
  - The resort: two pale green courts on one slab, black chain wire round it, the low stone wall that holds up the car park, the cream wall that hides the plant, a shelter, two tables on the sand and the trees. You go in
    by the gate on the far side from the cars.
  - The club: four courts and two, grey on mint, 14 lights, INVERLOCH in white on the green, the clubhouse with its verandah (the town had a red-roofed box there), the shade sails, the practice wall and the car park.
- **Level ground** (`tools/ground/inverloch/court_level.py`): a finer piece of ground under each, dead flat out past the fence, then a bank to the town's own land. It's a patch on the model, in the page's copy and the
  worker's, as the skate park's is: **run both tools again after a rebuild of the model.** `level` in the module and `SITES` in the tool are the same numbers, and the test holds them together. A point every 2.5 m, not 1.25:
  everything laid on it is cut at every point, so the finer one cost 50,000 more triangles for the same flat court.
- **`town.json`**: the eight pitches are `court` now, not `tennis`, which the model draws nothing for. If `inverloch-tennis.mjs` can't load there are no lines or nets, only grass.
- **The resort's road:** its loop road (`roads` 214 to 219) was 2.8 m of pale concrete, like a house's driveway. It's sealed and 5.5 m wide, as the satellite picture has it. The roundabout by the courts is red clay
  paving round a bed of shrubs, with a kerb. (Its `2` flag is off: with it on, the model stands a green cone in the middle.)
- **The resort's grounds:**
  - The lawn along its sea side was one flat bright green shape with the path through the middle. It's the town's mown grass now, up to the glass. The path (`roads` 419) ran within a step of the building's corner; it's
    where the satellite picture has it, up to 3 m further out.
  - A planted bed below the rooms at the north end, and the rest of the grass a dry December's, where it was the blurred photo. Its edges are under the roads, the paths and the buildings.
  - The boardwalk down from the recreation centre (`roads` 418) went through the hill for 5 m. It lies on the ground now.
- **Car parks** (`tools/inverloch/lots.py`): the edge of the resort's east one by the courts was 5 m too far over, up against them. The club's was sandy gravel with a square outline; it's plain asphalt, the shape it is,
  with the cars nosed up to a log.
- **From:** Google's satellite pictures of 2026 for where things are (good to half a metre or so, a metre or two at the front of the resort), the resort's own photo of its courts and the club's photo from a drone for what
  they look like. All looked at only; none of them is in here. **Guessed:** every height, the clubhouse's doors and windows, the gates, what the resort's shelter is, the plants in the beds, and the board on the clubhouse,
  which has only the club's name on it.
- 15,000 triangles (12,300 on a phone), with nothing loaded, drawn or listened for once you're playing. Tests: `tools/test-inverloch-tennis.mjs`. **Not looked at on his iPhone yet.**

## Inverloch: Rainbow Park, the fitness stops and the top of the Glade's steps (26 December 2026)

Rod's 65 photos of 14 December 2026, "The Glade to Pensioners Point". Some had been used that week (the Rocket Shed, the ketch, the yacht club's shed, the Lions shelter); Rainbow Park was still the model's own
made-up towers, sails and scattered tables. Ash, 26 December 2026: "Have we added all of dads photos?", then "Go". `inverloch-rainbow-park.mjs`, on Rod's list.

- **What it's from.** Eleven of the photos were lined up with each other, scaled by the swing and the photographer's height, and set on the map by the tower and the shelter's roof in Esri's aerial. The playground's
  pieces are right with one another to about half a metre, and where the lot sits to a metre or two. Behind the trees (the tables) it's looser, 2 to 4 m. (The information shelter was 25 m out, and
  isn't in the park at all: see "the information shelter and beach track 27".)
- **The path past it** is OpenStreetMap's, and runs a little nearer the bark than in the photos.
- **Since then:** the shelter and the coloured fence are `inverloch-bbq-shed.mjs`, and the playground, its seats, the barbecue and the tables have moved 3.4 m north (see "Rainbow Park's barbecue shed", 27 December).
- **Estimated:** heights and rungs on the towers, the net's ropes, the far side of everything, the trees' shapes. The real bush between the path and the beach is much thicker than the row of scrub here.
- **The model's own** playground and tables are left out by `globalThis.anOwnRainbow` (`apply_own_rainbow` in `tools/lidar/model_lidar.py`). It still draws the same random numbers, so the other playgrounds and
  tables didn't move.
- `rainbow-picnic-shelter.mjs`, a flat roof off a picture of 2014, is gone.
- The signs are our own wording. The second picture of signs grows 128 rows at a time now, not twice as high (`talls` in `inverloch-kit.mjs`): it's 640 high.

## Inverloch: tan scraps and dark yards off the lawns, and 699 driveways (26 December 2026)

Ash, with a picture from his phone of a tan corner and a thin tan outline on a lawn: "Random artifacts around town". Four different faults in the ground pictures (`town3d/inverloch-surface`), all over town.

- **Tan corners and outlines** (`tools/ground/inverloch/lawn_seams.py`). Each dot of the pictures says whether the ground there is drawn, or is grass if the photo's green there. Where it says neither, the photo from the
  air shows, 2 m to a pixel. That was left in slivers along property lines, 3,800 of them, and all round every empty lot, where the shader goes from one to the other and a quarter of the photo came through between. It was
  also left under whole streets of houses: Julia Street, Karkalla Drive, the west end of Headland Way, the caravan parks on Goroke Street, Townsend Bluff. All lawn now. Three blocks that had never been made are in
  (`MORE`: past Lohr Avenue the lawn stopped in a straight line across the back yards).
- **A ragged white line beside the foreshore paths** (`paths` in the same tool). The photo has its own pale path a metre or two from where ours is, and it showed between the path and the lawn: by the car parks on The
  Esplanade and along Surf Parade. The lawn meets the path now. The sea's side of the path is still the photo.
- **Dark asphalt yards round houses** (`tools/ground/inverloch/house_yards.py`). The first plan of the ground gave every big roof what a shop has: asphalt all round it. 92 of those were houses or units: 49,154 m2, in slabs
  with sharp corners, some with nothing left standing on them. Google's satellite pictures of 2026 show gardens at every one that was looked at (26 views). The real ones are in `KEEP`: the industrial estate, the motel, the
  caravan park's office, the clubs on the highway, the middle of town.
- **Driveways** (the same tool). A house with no concrete within 6 m of it has one now, 3 m wide, straight to its street by the shortest way clear of the other houses: 699 of them. 147 have no clear way out (a house behind
  a house) and still have none. They're made up, not measured: only that a house has one is true. Not where somebody has built a real one: `--built` takes what the app has laid, from `built_slabs.js`.
- **Still photo, on purpose:** paddocks, the beach and everything between it and the first road (Ash, 10 December 2026), and the soft dry patches laid by hand on some empty lots.
- **In this order**, from the pictures as they were: `lawn_seams.py`, `house_yards.py`, `scraps.py`, `lawn_seams.py` again, then `tools/inverloch/kerbs.py`, which drops the kerb at each new driveway. A second run finds next
  to nothing, but the tool's own notes say why `lawn_seams.py` now needs `--only` by Screw Creek.
- The pictures are 4% bigger in all (10.4 to 10.8 MB for the whole town), and a phone still holds as many at a time as it did. Nothing about how or when they load has changed. The kerbs' 457 new drops add
  0 to 0.7% to what a phone draws in any one view. **Not looked at on his iPhone yet.**

## Inverloch: what's on (26 December 2026)

Number 5 on the ideas list, which Ash picked: "What's on pins (0.1 MB): tap for dates and times. I'd pin the Lions' twilight market first, since The Glade hosts it from 30 December. Try to pin a few more".

- **`inverloch-whats-on.mjs`** has it all: 25 events at nine places, off the Visit Inverloch guide's own pages and the organisers', read on 26 December 2026. It says at the top how to add one: usually one line.
- **A calendar goes up by itself** at any place with something on in the next 45 days, showing the day of the next one (or TODAY and the time), moves on to the next date, and comes down when there's nothing left. It goes by the clock in Inverloch.
  Which are up, and the day on each, is worked out as the town opens; the card's words are worked out each time it opens.
- **On foot they're part of the town**, always there, 82 cm wide and 3 m high. **In Sky view they're a layer**, off as the town opens and turned on in Layers, as For sale is (Ash, later that day: "The what's on boxes are a bit big. In sky view they should be a layer". They
  were 1.3 m wide and 4.2 m high, and always up). Turned on from the ground, it takes you up to Sky view. `see()` says whether they're up. They're also drawn while the loading screen is, whichever view you start in, so they go to the graphics chip then and not mid-game.
- **Tap one** on foot from up to 45 m, or from Sky view with the layer on, where they grow as you go up (their corners are moved in place: no new piece, no new picture), about a quarter smaller than they were. The taps come from Explore's own (`onWho` on foot, the town's
  `pointerup` in Sky view), so there's no new listener. Nothing changes while a thumb's on a stick.
- **Go to** lists the next six first, soonest at the top, and finds the rest by typing ("market", "library", "fireworks"). `usual` in `services.mjs` keeps the Layers button from lighting up for a layer that's on to start with. None is now.
- **About 0.15 MB**: one piece, and one picture at half size.
- **Left out on purpose:** pubs, bars and tastings (children play this), anything in another town, and two listings that don't say enough: the Night Owls' exhibition at the Hub (are its doors open over the holidays?) and the Creative Flow studio (no address).
- **The end of the surf days isn't given**, as the guide says noon and the organiser says 2 pm.
- **When it's old:** nothing after 29 March 2027 is in here but parkrun. The guide's list is at <https://www.visitinverloch.co/whats-on>.

## Inverloch: Ramsey Boulevard's houses and Pensioners Point (26 December 2026)

The rest of Rod's 65 photos of 14 December 2026, "The Glade to Pensioners Point" (the first part is "Rainbow Park", above). `inverloch-point.mjs`, on Rod's list.

- **The seven blocks** between Hillside Avenue and Venus Street are Vicmap Property's (State of Victoria, CC BY 4.0), read on 26 December 2026. They match the photos block for block: a black house, a grey cube with a low
  wing, a long white one, an empty block, 9 Capri Place (in the town already, from Bangerz: left as it was), a small white one and a cream one on the corner. The model's plain houses on them were made up and are gone.
- **How big they are** is read off the photos by the fence's piers, taken as 2.6 m apart: half a metre or so along the street, less sure going back. Sides and backs are plain, and nothing inside is shown.
- **The point across the road** was in here too, its things set out by guess along the path. Rod took 23 more photos of it on 27 December 2026, so it's a place of its own now: "Pensioners Point, from Rod's photos", at the end.

## Inverloch: The Inlet (26 December 2026)

Ash, about the water of Anderson Inlet: "It's good you are doing this so keep going but i met the business". That's taken as the pub at 3 to 5 The Esplanade. (Inlet Fish & Chips, on A'Beckett Street, has been a place of its own since
24 December.) It was a plain charcoal box whose roof followed the ground, with a dining deck beside it.

- **`inverloch-the-inlet.mjs`**, a place on Rod's list. It was measured off Google Street View of October 2025, from four spots along the road lined up with each other: they agree to about 10 cm, and to about 4 cm for what's along the
  kerb. The roofs and the deck's size are off the state's aerial photo. They were looked at and measured, and neither is in the repo.
- **Its heights** are all over `Y`, how high the camera in the street was. The deck has its own measure, `D(s, o)`: `s` along its front from the west end, `o` out towards the road (minus is towards the footpath). The kerb, the ramp off the road
  and the footpath are in that too.
- **The land** fell nearly 2 m from the cafe's porch to the road, where it's half a metre in the street. `tools/inverloch/inlet_land.py` sets six of `height.png`'s spots so the front is level. Run it again and nothing changes.
  That's only right on High. Medium (what a phone uses) and Low keep every second spot, so the ground came up through the cafe's porch and over its steps. So the front is also one of the level pieces in
  `tools/ground/inverloch/court_level.py` (the tennis courts' tool), and it's now the same on all of them to about 15 cm. **Check any new place at Medium too.** The deck asks the ground at its east end how far to fall (`fall`).
- **The parking bays** each side of it are one now ("Inlet bays" in `lots.py`): they run on past the pub, where the deck stands in them. The kerb is down across the drive and at the ramp. A 3 for the fourth number of a corner is new: no kerb, and
  nothing of the car park's own laid behind it where it stops. With a 1, a scrap of asphalt turned up in the grass there.
- **The grass along the kerb** is raised to the kerb's top, with a short bank down to the footpath. The land's 30 cm lower than the kerb there, so on the ground it lay out of sight in a ditch.
- **You can walk** on to the deck off the footpath or in at its end, up the ramp or the steps to the doors, on to the cafe's porch, and up the drive. The tables aren't solid. The doors don't open.
- **Plain or made up:** the inside (the glass is dark), the back and the small things on the roofs, which don't show from the street. The signs are in plain lettering with a plain hexagon, not the pub's own badge. Left out: its cameras, and what
  was only there that day, like the motorbikes and the people.
- **If it can't load,** the old box and deck are drawn (`anOwnTheInlet` in `app.html`).
- **Next door** (the units at 7 The Esplanade) is still a plain dark block, and its drive isn't drawn, so the footpath stops at the pub's corner.

`tools/test-inverloch-the-inlet.mjs` builds it on the land of both qualities: no floor under the ground, no step over 28 cm on the ways in, and no two surfaces in one place.

It's built behind the loading screen with the other places. It listens to nothing, fetches nothing and changes nothing on the page once you're playing. It hasn't been tried on Ash's iPhone yet.

## Inverloch: the dark line across the lawns (26 December 2026)

Found while building The Inlet. On High, a step 4 to 8 cm high ran 230 m along z = -254.35, from Ramsey Boulevard to past the pub: a thin dark line over the grass, and a slit in the asphalt of the bays. It's the north edge of the
Glade's finer ground. The Glade's bank was moved about 8 m to match the Lions' photo (`apply_glade_bank` in `tools/lidar/model_lidar.py`), and the move was meant to fade to nothing at the edges, where that ground meets the rest. At the
north edge it faded out 8 m too late. `GLADE_FADE` ends it where the edge is. The bank, its steps and its contours haven't moved: only the 18 m next to that edge has, by up to 8 cm. Medium and Low have the edge 10 m further north and
never had the step. `tools/test-inverloch-glade-ground.mjs` lays that ground with the model's own code and checks all four edges.

## The caravan sites at the RACV resort (26 December 2026)

Ash: "Look around Inverloch for any other things that don't look right and add or fix". The resort's loop road had ten made-up cabins along it (OpenStreetMap has none there), and since that road was made its real width most of
them had their decks out on the asphalt. What's there is a caravan park. `inverloch-racv-vans.mjs` has it, put in by `inverloch-racv.mjs`.

- **Where things are** is off Google's satellite pictures of 2026, lined up on the town's own road: the 32 sites, the vans and cars there that day, both amenities blocks, the camp kitchen with its sail, six ensuite
  buildings, two playgrounds, a shelter, the bins, the hedges and the bigger trees. Good to a metre or two. The resort's own page says 32 sites, 12 with an ensuite, and that's what the picture has (two ensuites to a building).
- **What they look like** is from photos on that page of a site, an ensuite and the inside of the kitchen: orange boards, a roof that rises to one side over a row of windows, a slab with gravel round it. None are in here.
- **Guesses:** every height, the amenities' outsides (made like the ensuites), which side each roof rises to, doors and windows, what there is to climb on in the playgrounds, the colours of the vans.
- **The ground** (gravel, slabs, strips of grass, sand) is laid by `inverloch-tennis.mjs` with the rest of the resort's grounds, so it's one piece with them. The vans are the foreshore park's (`caravans` in
  `inverloch-caravan-park.mjs`), which comes out exactly as it did.
- **The path** from the west (way 452 of `town.json`) went through the kitchen and the playground on the map. It goes past the kitchen's door and round now, as it does from the air.
- **On a phone** the hedges leave out the low bushes along their feet. Seven of the fifteen cars that were there are in: every parked car is drawn wherever you are in the town, so they aren't free.
- `tools/test-inverloch-racv-vans.mjs` checks that nothing's on the road, the path or anything else, and that no two surfaces share a spot.

## Inverloch: motorbikes to ride (26 December 2026)

Ash: "Add motorbikes that I can ride". There are three: a red sports bike on the lawn by The Hub, a blue cruiser at the kerb outside Thirsty Camel, by the pub, and a yellow trail bike in the surf beach car park. They're nobody's real bikes: no make is copied, and where
they stand is made up.

- **`motorbikes.mjs`** draws them and works out how they move. `KINDS` at the top of the bikes says how each one goes, next to a car: top speed, pull, turning, how far it leans, how far its front wheel comes up, and its engine's note.
- **How fast** (Ash, later that day: "The motorbikes are a bit fast"): about a quarter slower than they were at any moment, as `go` and `pull` both came down by it. Flat out, and on Boost: red 120 and 210 km/h (it was 156 and 273), blue 102 and 179 (132 and 231),
  yellow 92 and 162 (120 and 210). A car does 120 and 210. The jet skis go by the same numbers.
- **To the rest of the app a motorbike's a car** with `moto` set to `s`, `c` or `t`, so walls, traffic, Boost, the handbrake, Go to and getting off all come from `townCar`. What's its own: it's 0.84 by 2.16 m (`townTrafficBodies.moto`), it leans into a bend by how hard
  the bend pushes, and Boost from slow lifts its front wheel. Boost it off the beach and it's a jet ski, as the cars are boats.
- **To stand one in Moorooka or Logan,** add a line with `moto` to that town's `cars` in `TOWN_RIDES`. Nothing else is needed, and a town with none doesn't load the file.
- **Moorooka has all three too** (27 December 2026, Ash: "Add anything missing to moorooka prime"): the red one on the paving outside the motorbike showroom at 1019 Ipswich Road, the blue one in a free bay of the chemist's car park across from the vet, and the yellow one
  at the top of the dirt track in Muriel Avenue Park.
- **Other players** see the bike, its lean and its front wheel up, and a rider with their own colour on their jacket. It's sent as `moto~s` (`moto~sw` on water). Someone whose copy of the app is older sees them on foot. It takes one: nobody can hop on behind.
- **What it costs:** a parked one is 2 draws and 10,000 to 15,000 triangles, one with a rider 9 draws and 14,000 to 19,000. The file's 53 KB (19 KB sent), loaded behind the loading screen with the others.
- **The sticks:** no new listener, timer or fetch. The rider, the moving pieces and the jet ski are all made as you press "Get on", once for each bike, and put away, not thrown out, as you get off: nothing's made while you ride.
  **Not tried on Ash's iPhone yet.** If a stick drops only while riding one, take the three lines out of `TOWN_RIDES.inv.cars`: then none of it runs.
- `tools/test-inverloch-motorbikes.mjs` checks both tyres and the stand are on the ground, nothing's in the same place as anything else, the rider's hands stay on the bars whatever it's doing, and that it leans, lifts and steers the right way.

## Inverloch: no green lines across the roads (26 December 2026)

Ash had asked for these to go twice on 23 December ("fix random white lines", "Some roads so not fully connect not green line"), and the lawns of the 26th brought some of them back: they were painted over the asphalt
that `under_streets.py` puts in the ground pictures under the streets. Going round every junction turned up others that had been there all along.

- **The asphalt under the streets is back**, and it's under the rounded corners now too, to 35 cm from the edge (it stopped 80 cm short, and left the corners out). `lawn_seams.py` puts it back itself after painting. The list of
  pictures says which ones it was last run on (`under`), and `tools/test-inverloch-under-streets.mjs` fails if anything has painted them since.
- **Corner pieces next to each other overlap.** At seven places, five of them the ways into a roundabout, they stopped 2 to 5 cm short of one another: a bright green curve across the road, as at Ullathornes Road's
  roundabout. `kerbs.py` runs each 30 cm into the next.
- **A corner's edge goes up and down with its street** (`cornerParts` in `inverloch-kerbs.mjs`), wherever that's more than 2 cm. It ran straight from one end to the other, up to 10 cm over the street or under it. The black line in
  the mouth of Goroke Street was a splinter of a corner standing nearly on end: corners are lit as if they were flat now, and drawn from above only.
- **A strip stands in each join between two streets with a step in it,** or between a street and its own rounded mouth. They rarely come to one height where they meet: a lane is 10 cm lower than Surf Parade. That's `apply_seams` in `tools/lidar/model_lidar.py`, for steps over
  2.5 cm. The strips are lit as the road is, and drawn from the lower side only.
- **What it costs:** one more draw and about 4,600 triangles for the whole town (under half a percent of what a phone draws there), and the pictures are 0.4 MB more in all.

## Inverloch: the bowls club level on a phone too (26 December 2026)

A phone (Medium and Low) keeps every second spot of `height.png`, 20 m apart, and High keeps every one. `club_land.py` had levelled the bowls club at 10 m, so on a computer it was right, and on a phone lawn stood up to 52 cm over the
corner of the west green, the paths and the shelters' floors: a fifth of the place. It's a finer level piece now, the same on both, as the tennis courts and The Inlet's front are (the fourth of `SITES` in
`tools/ground/inverloch/court_level.py`, model `?v=56`).

- **Levelling land in `height.png` isn't enough by itself.** Anything laid at a height of its own needs a piece in `SITES` as well, or a phone shows the lawn through it. Look at it on Medium before calling it done.
- **`tools/inverloch/land.mjs`** has the land as the model does, on High and on Medium, for a test to ask: `LANDS.Medium(x, z)`. `tools/test-inverloch-bowls-land.mjs` uses it, and it agrees with the running town to the millimetre.

## Inverloch: the homes in the village off Ullathornes Road (26 December 2026)

The town's list of buildings is older than the village on Julia, Belinda and Nadia Streets. It had seven of what stood there before, a dozen of the village's 49 homes, and one of those out in the corner of Nadia Street with its
verandah over the road. They're all in now, where they are.

- **`tools/inverloch/village_homes.py`** holds them, measured off the satellite picture beside the town's own streets (which agree with it to 30 cm), and puts them in `town.json` (`houses`), their drives in `inverloch-driveways.json`
  (`village`), and the 35 trees that stood on their spots in a line of `app.html`. Two homes under one roof are one. Running it again changes nothing. No picture is in the repo.
- **Guessed:** the colour of the walls, where a drive meets the house, and that they're all single storey.
- **The list's order matters.** The model throws its dice for a house (its door, its windows' lights, whether it has a verandah) by its number in the list. So the eleven old ones there were used again and the rest went on the end:
  nobody else's house changed. A home with no room for a verandah was given a number that doesn't get one (`porch`, which is the model's own dice).
- The town draws those streets a metre wider than they are, and some of the homes stand right on them, so a wall that was within 1.3 m of a street comes in that far.
- **What it costs:** 38 more houses in the town's 6,346, and 41 drives, all in pieces that are there already, so no new draws. A phone standing in the village draws about 1% more, and nothing more anywhere else.

## Inverloch: Escape Artist (26 December 2026)

Ash: "Setup escape artist, one player is the escape artist and must not be touched by another player. Favour attacker 1m. Players can use vehicles but not free mode. Add handicaps. If I touch the escape artist, I am now the escape
artist. The other player is stunned for 2 seconds. Game lasts 5 mins. The person who was the escape artist the longest wins. Ramming a car or plane counts as a catch." `escape-artist.mjs` has it all but what holds you still.

- **On trial.** It's there for Ash and his testers (`isExploreTester`), and for anyone who comes by a link from Invite someone (`?escape=1`). Everyone else has none of it, and doesn't fetch it. It holds you still when you're caught, so it
  waits for Ash to play it on his iPhone: `ESCAPE_ALL`, by `chasing` in `app.html`, turns it on for everyone.
- **Starting one:** Go to, Escape Artist. On your own, add a bot (below). Everyone else in town who has it is asked, and only those who say yes are in it (the race puts everyone in town on its grid; five minutes is a lot to be put in without asking). Nobody's asked with a
  thumb on a stick, in a race or in a T-rex fight. Everyone's put where the host is, on foot, and one of them, picked by chance, gets five seconds' start.
- **A catch** is decided on the screen of whoever does the touching, where the other one is drawn up to 0.75 s behind, and it counts from 1 m away, edge to edge: that's the attacker favoured. `SIZE` is how big everything is, measured off what
  townPeers draws, a plane's wings and body on their own, and a motorbike and its jet ski. (Something new to ride needs its size there: a test says so if it's missing.) It looks at every 40 cm of the way between frames, so nobody's gone through on a slow phone. Players' cars don't bump each other in Explore: they go through, and this is what makes it count.
- **Stunned** is `F.numbTil`, a time: until it, the stick and the keys don't reach your legs (`bsFlyTick`) or what you're in (`numb` in `townCar`), and there's no getting in or out. **The sticks themselves aren't touched**, so a thumb held right
  through walks you off the moment it's over, and as it's a time it can't be left on. A car spins to a stop, and a plane rolls right over and flies on (`C.knock`).
- **Handicaps** are 0 to 8, as in the race, 5% slower a step: `F.tagK` on foot, and the race's own (`raceRide`) in anything. `C.hcK` reaches the helicopter, the pigeon and the animals now too.
- **Not in it:** Sky view, jumping across town (its buttons are away, and `keep` puts you back if you find another way), riding with someone (nor by tapping their car, which got past this until 27 December 2026: `C.pickRay`), the bus and the drone (you'd be hidden, or standing where you left yourself). A second to get clear
  after each catch isn't Ash's, it's ours: without it three chasers in a bunch pass it round in a blink.
- **No server**, so who has it is worked out from a list of catches that every phone keeps, the same way on each (`chainOf`). Everyone says every 2 s which list they have, and any that differ are put together, so a lost message doesn't leave two
  escape artists. A phone that's cut off takes back a catch nobody heard about, and if it's the escape artist's the others hand it on after 8 s. The test plays whole games between pretend phones with a quarter of the messages lost and phones
  dropping out for up to 13 s at a time: they all end on the same list.
- **On the page:** with a thumb held from before Start to the end, the only thing that comes or goes is the game's own card, once, three seconds before go. After that it's only words, colours and which way the arrow points. No touch listeners of its own.
- 52 KB, one marker of eight triangles made with the town, and about 0.02 ms a frame in a game. Tests: `tools/test-inverloch-escape-artist.mjs`. **Not played on his iPhone yet.** Moorooka and Logan don't have it.

### Its bots (27 December 2026)

Ash: "Add in a bot into Inverloch 3d that I can test the tag game with." Add a bot, on the game's card, puts one in (up to three), so there's a game with nobody else about. `escape-bot.mjs` is how it gets about, and the rest is in `escape-artist.mjs`.

- **It's one more player,** played by the phone of whoever added it. It has a `newGame` of its own, and what it and its player say to each other goes by the same words the others use, a frame later. So being caught, the two seconds, who has it and the times are the
  game's own rules, not a copy of them. `P.put` in `townPeers` puts it in with the other players, so it's drawn, named and pointed to as they are. It isn't someone to invite, chat to or ride with: `folk()` counts the people in town without the bots, so
  Chat and Emote don't come and go under your thumb as one runs in and out of 200 m. Twelve players is the most a town shows, and bots go over that (to sixteen), or there'd be one after you that you couldn't see.
- **As quick as you, less its handicap.** On foot it runs at what the Move stick gives you, 11 m/s. It starts with a handicap of 2 (10% slower), which is on the card to change. Running away it only manages 92% of that, or it'd never be caught. It sees you a quarter of a
  second late, so it can be dodged, and with you nearly on it, it turns sharply every few seconds. With you more than 38 m off it jogs. It keeps within a couple of hundred metres of the start.
- **Finding its way:** straight at you if there's room, or a way round found on a grid (`search`), a little a frame, so no frame's held up. First a short one; if a fence has its gate a street away, a longer one while it heads for the nearest it can get. What stops it is what
  stops you: the walls in `T.invStatic`, deep water and the edge of town. Sent from one spot to another all over the real town 560 times, it got there 556. The other four started or ended in a yard with no way in or out on foot. It never goes through a wall to get there.
- **It takes a car when you're in something,** the nearest parked one within 90 m, and gets out when you do, leaving it there, as a player does. It turns and brakes as your car does, and tops out at 120 km/h less its handicap. No Boost, but it picks up speed a bit quicker than you do
  without yours. Jammed, it backs up and keeps out of that gap for 20 seconds; four times and it gets out, runs for five seconds, and leaves that car alone for a minute and a half. It doesn't fly, or go on the water: fly and it waits underneath.
- **With other people in the game too,** what the bot says goes out as `by` and where it is as `bot`, five times a second (ten in a car). Everyone takes those only from the player whose bot it is (its id is theirs with `*1` on the end). When that player leaves, so do their bots.
- **Your phone put away:** if it's only you and bots, the game waits.
- 20 KB, fetched with the game, and about 0.15 ms a frame for one and 0.35 for three, measured on a slow computer. No listener, timer or fetch of its own, and nothing on the page changes when it gets in or out of a car. Tests: `tools/test-inverloch-escape-bot.mjs` runs it round a
  made-up town and plays whole games.

## Moorooka: front fences with bars in them (26 December 2026)

378 homes and businesses in `MOO_LITE` have a see-through front fence (`f: ["t", ...]`), about 7 km in all, and each was a top and a bottom rail in mid-air, with nothing between them and nothing holding them up. An earlier go at a
see-through panel "didn't draw", so the rails were left on their own.

- **The bars and posts are one picture,** 512 dots by 8 (`FENCE_BARS`, `townHousesLite`), laid between the rails with `opacity: 0.99`, which is what makes `addParts` take the see-through part of a picture (the state school's fences are done
  the same way). It's white, and each fence's own colour goes over it.
- **Whole panels only.** As many are fitted into a run as sit nearest to 2.4 m each, with a post to finish on, so there's one at both ends and either side of every gateway. Only the posts reach the ground.
- **What it costs:** one more draw for the whole suburb, and two triangles for each run of fence. Nothing to download.

## Inverloch: the caravan park on Goroke Street (26 December 2026)

Inverloch Surfside was a hundred made-up cabins and vans standing about on one lawn, with no lanes. It's built as it is now: 155 sites in their rows, 1.4 km of lanes, the office and the games room, the playground under its sails, the
oval, the shed and the boats, the timber signs and boom gates, the fence, and the slanted parking along the street. `inverloch-surfside.mjs` is one more place on Rod's list (`inverloch-rods-list.mjs`), so it shares that list's draws.

- **Where it's all from.** Every roof (where it is, which way it runs, how long and wide, its colour), the lanes, the sails, the parked cars and the big trees are off the satellite picture of 2026, lined up on the town's own streets,
  which agree with it to half a metre. The numbers, which way in each row has, and what's under the trees are off the park's own map of 2025: about one site in six can't be made out from the air. The front is from Street View of October
  2025. None of those pictures are in the repo, nor the park's badge.
- **Guessed:** every height, the walls' colours (but for the front row and the ones that were for sale), windows, doors, and what's to climb on in the playground. The boom gates are drawn up, so you can drive in.
- **The lanes are streets like any other,** in `town.json` (`tools/inverloch/surfside_lanes.py --write`; running it again changes nothing). So they stand up to a car, the kerb opens for them, and they come out in the ground's
  picture. They've no names, so no traffic goes in. It also moves the shared path along the front 2 to 3 m west, off the parking and on to where it runs. After it: `tools/inverloch/kerbs.py`, `tools/ground/inverloch/under_streets.py --write`.
  A lane's end is round, half as wide as the lane: stop it that far short, or it opens the kerb across the street.
- **Paint and pavers on a street** vanished from about ten metres off, because the town's streets are drawn a touch nearer than they are and paint wasn't. `asStreet` in `inverloch-kit.mjs` draws them as much nearer.
- **The top row stands on a bank:** its floors are at most 1.15 m over the lowest corner, and the back is dug in. Without that they were on stilts 3 m high.
- **What it costs:** about 42,000 triangles on a computer and 38,000 on a phone, in 110 m blocks, less the hundred cabins it replaces, and no new draws. `tools/test-inverloch-surfside.mjs` checks that nothing stands on a lane or in
  anything else, that you can walk every lane, and that no two surfaces share a spot.
- It replaces the first pass at the entrance (`surfside-goroke-arrival.md`).

## Inverloch: the jetty, its toilets and the coach stop (Rod's photos, 26 December 2026)

Rod sent 289 photos on 26 December 2026, a set for each place. These are the ones along the water. Four places on his list (`inverloch-rods-list.mjs`), so they share its draws.

- **How it was measured.** Three photos of the toilets were solved together (the corners agree within 4 pixels), which gives the block's shape. Its size and where everything stands are off the state's aerial photo (Vicmap, about 12 cm a dot),
  which agrees with the town's own car park and paths to about a metre. The phone's photos say they were taken with a 13 mm lens. They weren't: it works out at 23.4. Its compass is up to 15 degrees out. No photo or aerial is in the repo.
- **`inverloch-jetty.mjs`, the timber jetty.** It was a brown boardwalk with a made-up ramp up off the beach and a wide square end. It's the real shape now, level with the car park where you walk on. The model still works out its own (for the
  people, the gulls and the boats) but draws nothing when `anOwnJetty` is set (`apply_own_jetty` in `tools/lidar/model_lidar.py`), and `invTimberPier` in `app.html` is only for when this file can't load. The boat ramp's right side went 2 m
  out to meet it (`RAMP.w1`), as the town's ramp heads a few degrees off the real one, and the car park's corner came in to the walk's edge.
- **`inverloch-jetty-toilets.mjs`, the toilets and the park round them.** The path is moved on to the real one, and three tables, the stone barbecue, a seat, the two disabled bays and the scrub are new. The land fell 90 cm along the block, so
  there's a level piece under it (`SITES` in `tools/ground/inverloch/court_level.py`, on the end of the bowls club's: two pieces of finer ground can't overlap).
- **`inverloch-coach-stop.mjs`.** Two shelters where the town had one small one (`E.stop` in `invInletEsplanade`, still there for when this can't load).
- **The Inlet's deck** has its orange sign, its blinds down, and new boards along the footpath and across the west end, so you go in off the footpath only.
- **`tools/inverloch/rods_trees.py`** puts a place's `SCRUB` into the town's own list of trees, where it costs next to nothing, and moves the paths and the jetty's line. Run it after changing either. `inverloch-bits.mjs` has the small things
  more than one of these places uses (tables, the timber seat, a solar light, boards with gaps between).
- **Guessed:** the heights of the posts, what's under the deck, the south side's mooring posts, and what the small notices say (grey lines). Left out: every camera and its sign, the ads on the bins, and the people.
- `tools/test-inverloch-foreshore.mjs` walks out along the jetty and through behind the toilets' screen, and checks that nothing stands in the land, on a path or on the road.

## Inverloch: the kindergarten (26 December 2026)

Inverloch Kindergarten, 2 Edgar Street, was one plain house. `inverloch-kinder.mjs` is one more place on Rod's list, from nineteen photos he took that day (not in the repo). It faces A'Beckett Street.

- **Sizes.** Six of the photos were lined up together, with the scale off the wall's blocks (20 cm a course) and the door. What shows from the street is good to about 15 cm, and the brick building, seen past trees and posts, to
  about 40 cm. The bearings a phone writes in its photos were 10 to 24 degrees out here, so they weren't used.
- **Guessed:** how far back both buildings go, their backs, and the roofs that can't be seen from the street. The playground behind isn't in any photo, so it isn't here.
- **Left out:** the sponsors' names, the notices, and the artist's picture on the sign, which is a plain one of ours.
- **Two floor levels,** as the land falls 1.4 m along the front: one for the green wing and the block wall, one for the brick building and its verandah.
- **The old house** is one of the town's packed ones, so clearing the ground it stood on takes it out.
- About 8,600 triangles (5,700 on a phone), and no new draws. `tools/test-inverloch-kinder.mjs` walks in at the gate, up the steps and down the ramp, on both of the town's lands.

## Inverloch: the Inverloch Corner Store and The Sand Bar, 2 Cuttriss Street (26 December 2026)

`town3d/inverloch-corner-store.mjs`, from photos Rod took on 26 December 2026. None of them is in the repo.
It was a plain brown shell. It's the red-brown brick building with the cream band and dark windows now, two steep green
roofs, and the corner tower. The shop's card, name and tap are the town's own and haven't changed.

- **Out the front:** the balcony, the turf strip with its tables, the folded yellow umbrella and the hatched corner.
- **On Cuttriss Street:** the outdoor tables, the ice cream hatch, the sliding gate, the beer garden (container bar,
  tables, lights and screen), the trailer and the power pole.
- **Behind:** the carport, bins and generator, and the brick house with its wall, awnings and flagpole.
- **The crossing:** brick pavers with a dark edge, white bars each side, four yellow bollards, white posts and the
  red-and-white hoops. The street's broken centre line stops for it.

### The Cuttriss Street toilets and the Anderson Inlet Angling Club

`town3d/inverloch-angling-club.mjs`, from the same photos. Both were boxes (town.json 217 and 0).

- **Toilets:** grey boards under a sloping blue-grey roof, three doors, the basin, and a timber deck you reach by the ramp.
- **Club:** pale boards, a wide hipped roof, the verandah on posts, the higher part at the east end and two signs.
- **Round them:** the paths, a picnic table, a gum, scrub, the shower, a seat and the posts by the car park.

**How good it is.** The buildings' outlines come from the map and the photos were lined up on them. Allow about half a
metre on the shop and the toilets, and a metre or two in the beer garden, at the house and at the back of the club.

**Guesses.** The back walls, the club's windows on the caravan park side, the inside of the beer garden, what's on the
roofs, and how deep the house goes.

**Left out.** People, cars, plates, cameras, phone numbers and logos. Also the give way and parking signs, and the third
bay of the brick house, because the model has another house standing there.

`invCuttrissCornerStoreRoof` in `app.html` is still there, and is drawn only if the list doesn't have `corner`.

**Triangles.** About 12,400 more on High and 8,600 on a phone, with no new draws, so the list's limit in `tools/test-inverloch-rods-list.mjs` went from 345,000 to 358,000. `tools/test-inverloch-corner-store.mjs` tests both files.

## Inverloch: Lucky 13 Mini Golf and the builders' yard (26 December 2026)

`town3d/inverloch-lucky13.mjs`, 83 to 85 Wonthaggi Road, from ten photos Rod took that day (not in the repo). It was grey sheds from `app.html`, and eight made-up greens and a paling fence from the estate's file.

- **The course:** the loop with its brick spiral and curved timber wall, the timber box, the yellow zigzag, the river with its seat, the blue and white one, the brick zigzag and the long green in the south-west corner. Then the
  beds, tubs, cable reels, umbrellas, the row of planter boxes and the two wire fences with their banners.
- **The sheds:** charcoal iron with white gutters, the glass door with its ramp and rails, the bike hoops, and the cross shed with its roller door.
- **Behind:** Fair Dinkum Builds' yard with its black office, brush fence and steel. **In front:** the car park, its yellow posts and swing bar.
- **How it was measured.** Seven photos were lined up together on the shed's long west wall (`u` and `v` are the estate's own metres). The wall is good to about 15 cm, the course to about 40 cm, and the car park, yard and office
  to a metre or two.
- **Guessed:** the backs and roofs, the car park's south end, the greens' numbers other than 4 and 9, and the south half of the south-west green. **Left out:** the phone number, the drink's name on the umbrellas, the trucks next door.
- **The estate leaves the lot alone:** its `PAINT` has a `.` over it, so `groundPlan()` is empty there. `invWonthaggiArcade` in `app.html` is still there, and is drawn only if the list doesn't have `lucky`.
- About 12,400 triangles (9,800 on a phone), with no new draws, so the list's limit went from 358,000 to 371,000. `tools/test-inverloch-lucky13.mjs` drives in, walks to the door and goes round the greens.

## Inverloch: The Hub from the outside (26 December 2026)

`town3d/inverloch-hub.mjs`, 16 A'Beckett Street, from 102 photos Rod took that day (not in the repo). 79 of them are of the inside, which is built now too: see "Inverloch: inside The Hub" further down. It was one flat-roofed block over the whole site, 2 m too far out at the front, with a
made-up playground: part of the clock block (`townModelBlock` in `app.html`), which the weather view still uses.

- **What's there now.** *A'Beckett Street:* the library (glass from end to end, every third bay louvres, a round window in its end wall), the doors set back under the name, the visitor centre with its posters and yellow window, the paving,
  bike racks, four painted dinosaurs, the rail, the yellow flag, the two flagpoles, and the big gum with a picnic table under it. *Reilly Street:* the Community House, the porch, the brick store, the bottle-refill post, the hoops, the bench.
  *The playground:* the tower, two slides, seats, table, dolphin, fence, gate, tea-trees, and the recess with the blue doors. *By the kerb:* the map shelter. *Behind:* the community hall with its solar panels, and three courtyards.
- **How it was measured.** Seven photos of the front were solved together and six of the Reilly Street side (3.4 and 3.9 pixels out in 2,000), with the 1.2 m poster boards and the 2.04 m doors for scale. The plan, roofs and courtyards are off
  the state's aerial photo, in which tall things lean 28 cm east for each metre they're high. With that taken out the two agree to about 30 cm. The blues were worked out from how the town's light falls on each side.
- **Its own metres:** `at(u, v)`, u east along the fronts and v south, from the visitor centre's south-west corner post. Heights are over its floor, which is level all through and set just over the highest the land gets under the rooms.
- **What it takes out of the clock block** (`globalThis.anHub`): `drops` (the old building, playground, front kerb and the path that ran into its doors), `OLD` (its outlines, which stopped people in the courtyards and out the front), `PAVED`
  (the block's path on Reilly Street is cut at the forecourt, as it is at `INV_PAVE_CIVIC`), and `flag` (the block's two flags fly from the real poles, at three quarters the size). The handrail, slab, yellow pillar and "Open" flag that
  `townModelExtras` stood at the old doors aren't drawn: photo 96 looks straight down the path from the doors, and there's no pillar on it. The other yellow pillar, by the path to the street, stays.
- **The street isn't quite where it is in life.** Reilly Street's footpath and kerb are about 3 m further east here (the lanes were made to fit), so the map shelter stands 2 m east of where the photos have it, on the footpath by the kerb.
- **The grasses** are one drawn tuft, cut out and stood up on 8 to 11 cards, as the skate park's are: a quarter of the triangles that blades took. To add one: `clump(u, v, r, h, GOLD or LEEK)`, from `plants(K)`, which the inside uses as well.
- **Trees are the kit's here,** not `SCRUB`: the town's own list plants none inside the clock block.
- **Guessed:** the walls along the car park, the hall's walls (only their tops show in the photos), what the roofs do behind the front ones, and what's in the courtyard behind the library. **Ours, not copies:** the sea on the
  Community House, the posters, the panels on the refill post, the map. **Left out:** people, cameras, locks, phone numbers, the opening hours (lines stand for them), and the bushfire sign and the defibrillator, which nobody should go looking
  for in a game.
- The link to it (`/the-hub/`) stands you where its new picture was taken. The shop cards for the visitor centre, library and Community House are on the real walls, and the GPS leads to the doors (The Hub, the community hall) and to the skate park's toilets, not into a wall.
- About 16,400 triangles (12,400 on a phone) now that you can see in, with no new draws, and the list's limit went from 371,000 to 386,000. The town as a whole is a little lighter for it: with the old block's pieces gone a phone has 14 fewer draws in the town centre, 10 fewer pictures and
  about 13,000 fewer triangles. `tools/test-inverloch-hub.mjs` walks to both doors, in at the playground's gate and round
  the tower, on the computer's land and the phone's.

## Moorooka: Ipswich Road through the Magic Mile, where it is (26 December 2026)

1.4 km, from Moorooka Station to Beaudesert Road. It was the map's two carriageways, each one width all the way, with a strip of bright lawn halfway between them. Set beside an aerial photograph straightened along the road:

- **The south-east side was up to 8 m too wide** between Forest Street and Gow Street: asphalt over the whole verge and its street trees. The town's own bus stop at Lyon Street, which is where Translink says, stood in the middle of the
  road, and people waited on the median.
- **The median isn't grass.** It's dark bitumen between concrete kerbs, 1 to 3.5 m wide, and runs straight past Chaucer, Hansen, Lyon, Helles and Gaba Tepe Streets, where it was open.
- **No turn lanes, arrows, stop lines, crossings or lights,** and none of the red patches, edged in yellow, in the mouths of the side streets.

All of it is in now, from `tools/ground/ipswich_road/`:

- **`real.py` has the real road,** as (metres along, metres across) from the line in `common.py`: kerbs, lane lines, islands, paint, side streets, driveways, trees, lights. `strips.py` straightens the photograph along that line and draws all
  of it back on top, to read it and to check it. **Where** each thing is comes from Queensland's 10 cm photograph of 2022, the only one squared up well enough to measure (Esri's satellite picture is 1 to 2 m out here). **What's there** was
  checked against Esri's of 17 November 2025 (the same lanes, arrows, islands and red patches) and Street View of August and September 2026 (the median, the yellow line, the grass and the trees). No picture is in the repo.
- **`design.py` turns it into the model's streets.** A street has one width from end to end and its cars keep 1.7 m either side of its line, so each piece has the real lane line for its line and the width that suits its kerb best: the lanes
  are within 0.4 m of the real ones and the kerbs within 0.9 m (they were up to 8.7 m out). **No carriageway of two lanes can be under 7.5 m:** `townLaneOf` in `app.html` counts it as one, and its cars drive down the lane line.
- **`streets.py`** puts those in `town.json`, runs the side streets on to meet them, and lays the ground: asphalt between the kerbs, and what was road and isn't is grass, or paved where the real verge is. It runs once, on a town that hasn't had it.
  The south-east side has a new piece, at the end of the list, as the kerb steps back 2 m by the entrance at station 290. The link across the middle at Chaucer Street is a single point now: the island's in the way.
- **`tools/moorooka/kerbs.py` works out the kerbs the model will draw** (`x1` and `anJoin`, in Python: it puts all 22 corners along here where the model had them, to 5 cm), so the ground and the red patches are cut to them. A corner's 5 m, or tighter
  where a kerb stops closer to it than that. **One place in `kerbOff` anywhere round a corner and the model leaves the whole corner's kerb out**, and asphalt behind a kerb at a side street's mouth is that street's, not a driveway, so those
  aren't put in. Where two kerbs ran right up to each other and left a square gap, one is stopped a step short so there's room for the round (`stops`). All 34 corners have a kerb now.
- **`things.py`** has the street trees (at the end of the list), and can be run again. **`emit.py`** writes `MOO_IPS` into `app.html`, and its islands into the beta, which shares the map.
- **`medians()` in `townBowls` draws it** with Beaudesert Road's: kind 18 is a bitumen island, `reds` the red patches, 2 cm under the lines that cross them, and `lights` the traffic lights. The model leaves its own paint off (`anNoPaint`).
- **What it costs:** nothing more to download but about 18 KB in the page, and no more to draw: 5 more draws in a view at most, and between 1% less and 1% more triangles.

To change the paint: `real.py`, then `emit.py app.html beta/app.html`. To change a kerb: put `town.json` and `surface/` back as they were before this, run `streets.py --write` and `things.py --write`, then the list under "After any change
to `surface/`".

`tools/test-inverloch-moorooka-ipswich.mjs` checks that the pieces join, that a car in any lane keeps a metre and more off the islands, that no street crosses one, that the beta has the same ones, and that there's a kerb round
every corner with a red patch, which stops at it.

Not done: Lucy Street's slip lane and its little island; the slip lane into Gow Street; the words on the road (A7, Ipswich Rd); the overhead signs; the medians past either end. Traffic doesn't stop at the lights (nor at Beaudesert Road's).
The trees are where they are to a few metres, and which are poincianas is a guess from Street View.

## Moorooka: a kerb round the corners that had none (26 December 2026)

At 491 of the town's 1,293 corners each street's kerb stopped short, with a square end sticking out past the grass into the road, and nothing round the corner between them. 345 of them have a kerb the whole way round now.

- **Why they had none.** The model rounds a corner by 5 m, or tighter where a street's kerb comes closer to it than that, and the ground's corners are rounder. The kerb would have stood up to 1.6 m out in the road, so on
  21 November those corners were left out (`kerbOff`), which was right as far as it went.
- **`tools/moorooka/round_corners.py`** looks at each one and finds the round, each side on its own, that keeps to the edge of the ground's asphalt: 197 of them to 20 cm and all 345 to 50 cm. It puts them in `town.json`'s `kerbRound`. Run it
  again after a change to the streets or the ground: it keeps what's there and looks at what's missing. It leaves alone a corner that suits no round: most of the 146 left are the outsides of roundabouts, slip lanes and driveways that come
  out on the corner.
- **`corner_model.py`** is the model's side of it (`moorooka-model.js` `?v=119`): each street's kerb stops where the round starts, the round is drawn between them, and then the model looks for its own corners as before. If the file clashes
  with main, take main's and run it again.
- **`kerbs.py`** works out what the model will draw, in Python, for trying things and to say why a corner has none. `kerb_lines.mjs` lays them with the model's own code, and is what the tests go by.
- **What it costs:** 6 KB more in `town.json`, no more things to draw, and 18,000 more triangles over the whole town (1,000 to 5,000 in a view, of 750,000).

`tools/test-inverloch-moorooka-corners.mjs` checks there's a kerb all the way round each of them, and no street's kerb running on past where the round starts.

## Moorooka opens light on a phone (26 December 2026)

Ash, with Safari's "A problem repeatedly occurred" on Moorooka: "Fix moorooka, keep initial load light and dial up if possible". His iPhone's notes had it closing three times in half a minute, 6 to 14 seconds in, with no error. Safari may close a page
from about 1.5 GB, and it counts what the graphics chip holds. On a simulated iPhone 17, by Apple's own count (`tools/memory/README.md`), page and graphics together:

| | the most | once you're playing |
|---|---|---|
| before, a first visit: Low, then Medium built beside it | 1,230 to 1,660 MB | 1,200 to 1,400 MB |
| before, every visit after that | 1,450 to 1,500 MB | 1,450 to 1,490 MB |
| now, either | 750 to 840 MB | 725 to 830 MB |

It opens sooner as well: the loading screen went after 17 s, where it was 26 (the middle of six each, on a slow Mac).

About 600 MB of it was the signs: 200 MB of canvases, each held three times over by an iPhone long after they'd been sent to be drawn.

**On a phone** (`townModelPair` in `app.html`):

- **One town, from the first visit:** Medium's (or Low's, on a phone that's been too slow for it). Never a second one beside it, so a phone keeps no list of what's handed over either.
- **Sent and let go of as it's built** (`letGo`), as Inverloch's is: each shape and picture goes to the graphics chip behind the loading screen, and each canvas is emptied. One that's painted on or handed over again says so: `kept = true`.
- **They're painted in the page, not on the graphics side** (`anOnce`: `willReadFrequently`), which is where Safari paints unless it's told. It had to fetch each one back to send it on: 514 pictures took 4.4 s, and 0.7 this way. Use it for anything
  painted once and handed over, `getContext("2d", globalThis.anOnce)`, and not for what's drawn over and over on the screen.
- **`townShops` paints its signs and windows 0.7 the size** each way, half the memory (`sized`). They're laid out at full size and drawn smaller, so nothing moves. The vet's joke is painted whole: its rails go on afterwards, by the canvas's size.
- **Then it turns itself up** (`turnUp`). It opens without its shadows. Once it's kept up for three seconds running and nothing's touching the screen, they come up over half a second. It's the switch Auto has used since 24 December, so nothing's built,
  loaded, painted or compiled while you play. If they slow it they go off again. Too slow even without them, and it opens on Low next time.

**For everything** (`tools/moorooka/light.py`, model `?v=120`): a corner takes 24 bytes, not 40; each house is made once, its far-off version being the first part of the near one's list; and nothing's turned into a plain list on the way in. Opening asks for 2.8 GB
in all, where Low alone asked for 4.6, and most of that was thrown away again: Safari's engine is slow to clear up.

- **It looks the same.** 16 places at phone size and 7 on a computer, before and after, dot by dot: only the people, cars and the car yard's tube man had moved.
- **Less goes on while you play.** The signs used to go to the graphics chip one a frame as you walked. They're all there before you start.
- The crash note's `gmb` counts a list that several pieces share once: it said 681 MB where there were 169.
- `tools/test-inverloch-moorooka-light.mjs` checks all of this, and that the shadows never come on under a held thumb.
- Not in it: keeping fewer ground pictures as you walk away (#1182), which makes a phone load more while you play.

## Moorooka: two names put right in Sky view (26 December 2026)

The names on the map come from a list in the model, and `tools/moorooka/map_names.py` changes two of them (`moorooka-model.js` `?v=121`): 51 Mayfield Road was the Uniting Church and is the Moorooka Mosque, and St Brendan's Primary School closed at
the end of 2026, so the name's on St Brendan's Church beside it. Go to had both right already. If the model clashes with main, take main's and run it again.

## Moorooka: footpaths that carry on (26 December 2026)

In 84 places a footpath stopped and started again a few steps on, in line, with nothing but grass between. `tools/moorooka/join_paths.py` joins 59 of them (172 m, 53 of the ground's blocks). The paths were read off an aerial photograph, where a tree
hides what's under it: a guess, but a path that lines up with itself 3 m on hasn't stopped.

- **18 are left on purpose:** one of the town's buildings or side fences stands across the way, and the path was cut there so it wouldn't run into the wall. (Those are the ones to look at next. A building on a footpath is usually a shop whose outline has its
  awning in it, or a street drawn a little wide.)
- 7 more are left because the two ends aren't two paths: a stub by a driveway, or a second path beside the first.
- Run after it: `off_new_paving.py` (two street lights and a tree moved), `cars_off_path.py` (one car), then the rest of the list under "After any change to `surface/`". Run again, it finds nothing to join.

## Inverloch: The Inverloch Motel, 39 Powlett Street (26 December 2026)

`town3d/inverloch-motel.mjs`, from 25 photos Rod took on 26 December 2026. None of them is in the repo.
It was a two-storey block with silver slats and six square hedges in front. It's the long, low, single-storey white
building now, under a flat dark-edged roof with a bend in the middle, behind its cream picket fence.

- **Along the front:** the fence with its dipping tops and grey posts, 17 clipped shrubs, 32 palms, the red-arrow sign,
  the tall two-sided sign at the bend, the power pole and two marker posts.
- **The office end:** the white pier with its diamond window, the MOTEL and OFFICE signs, the brick garden bed, a dark
  sheet fence, two leafy trees, and the drive in dark asphalt round the back.
- **Out the front:** the path that curves from Powlett Street to the drive, with its branch to the road and its loop round
  the roses, the round rose bed, and the garden's sign. The folding NO VACANCY board is by the drive.
- **Across A'Beckett Street:** the long rose bed, the frame with the service clubs on it, and the market board.

**How good it is.** Ten photos were lined up together against the fence, which was already mapped
([OpenStreetMap way 988785313](https://www.openstreetmap.org/way/988785313)). Spacing along the fence is good to about
40 cm and heights to about 15 cm. The whole west leg could be a metre out along the fence. The office end, the drive and
both gardens were placed by eye from where Rod stood, so allow a metre or two.

**Guesses.** The back wall and the lower east end (from the mapped outline; the photos don't show them), the roof's
colour, how far back the building goes (about 10 m), and what's behind the screens.

**Left out.** The phone number, the motel's emblem (a plain blue hexagon instead), the clubs' badges (plain discs and
words), the name on the garden sign, the camera on the pole, cars and plates. The black ivy fence and gate at the east end
aren't there, because the model has a house standing on that spot. The picket gate marked 39 at the west end, and the
timber fence, brick house and pencil pines over the drive, aren't there either.

`invMotelFrontage` in `app.html` is still there, and is drawn only if `inverloch-rods-list.mjs` doesn't have the motel.

## Inverloch: Inverloch Healthcare, 18 Reilly Street, and either side of it (26 December 2026)

`town3d/inverloch-reilly.mjs`, from 13 photos Rod took on 26 December 2026. None of them is in the repo. The model had
four made-up buildings here (three of them two-storey shops). From FoodWorks north it's now:

- **The empty block:** dry grass and bare ground behind temporary mesh fencing, with keep-out boards and a bin on its side.
- **The healthcare house:** tan brick with a dark band, green roofs, the corner window, the porch with its white rails, and
  a ramp you can walk up. In front are the brick fence, clipped hedges, the two-sided sign, the pine screen with its yellow
  kerb and the timber seat. The drive goes through to parking at the back.
- **The car park:** dark gravel, the rusty mesh gates standing open, old grey pickets, white panels along the fence, the
  concrete path, kerb stops, and the big trees.
- **The brick units:** the front one with its cream gable, awning and screened porch, its garden wall with two
  letterboxes, roses along the drive, and a plainer unit behind.

**How good it is.** Four photos were lined up together with the house's outline from OpenStreetMap. The brick fence, sign,
windows and porch are good to about 40 cm along the street and heights to about 15 cm; the lot could be a metre out
together. The car park and units were placed by eye from where Rod stood, so allow a metre or two. The town's footpath is
as wide as the real path and its grass together, so the front fences stand about two metres too far back and the front
garden is a metre short.

**Guesses.** All the backs, the healthcare's north side, the rear unit's shape and garage door, how far back the car park goes.

**Left out.** The phone number, web address and pathology company's emblem (its name is plain words), house numbers, cars
and plates. The danger boards say only DANGER, KEEP OUT.

## Inverloch: L.A. Auto's painted doors, its lane and Topwater Marine (26 December 2026)

`town3d/inverloch-la-auto.mjs`, from five photos Rod took at 66 Dixon Street. None of them is in the repo. The workshop is still
`inverloch-post-office.mjs`'s; this adds what his photos show.

- **The painted doors:** an outback scene across both doors, a cream ute, a red sedan and a white beetle on red earth under a
  blue sky, with three gum trees. It's a drawing of its own, not the photo. The small door has its plate, green box and handle.
- **The front's clear:** the two parked cars that stood in front of the doors are gone (none are there in the photos). The
  purple one by the fence and the wagon by the window stay.
- **The lane:** a tan panel, a chain wire double gate with three strands over it, and the grey iron fence, tall by the gate and
  lower to the street, with bark and bushes in front. Behind the gate are old window frames, a lean-to, two bins, the white four-wheel
  drive with a canopy and its spare wheel, and a yellow hatchback. The gate's shut, and those two can't be driven.
- **Topwater Marine, number 64:** `invDixonWorkshop64` in `app.html` still draws the walls, now in brown brick with a dark door. This
  file puts on the ribbed sides, dark blue gable, downpipe, air conditioner, aerial, and its sign on the wall instead of on posts.

**Its west side (27 December 2026).** Rod sent one more photo, down the workshop's side from the front corner. What stood there was an open awning, and the fence slanted in to the
workshop's corner. It's a shut shed of brown-grey iron, set back 2.8 m from the front, about 2 m high under a flat pale roof, with the workshop's meter box and downpipe beside it and three
rusty hoods over it; and the fence runs straight back past it, all the way to the bike shop's (`SHED` and `FENCES` in `inverloch-post-office.mjs`). In the photo the shed's 3 to 4 m wide. Here
it's 1.7 m, which is what there is between the wall and the fence: the workshop stands about 2 m too far west (see "Where they stand" under the Post Office), and moving it would shut the lane on
its other side.

**How good it is.** The painting is within about 10 cm of where it is on the doors. The gate, fence and lane were placed by eye
against the workshop's corner, so allow half a metre.

**What it costs.** The painting takes the list's second signs picture from 1024 to 1152 rows (about 1.4 MB on High, less on a phone); the list's test allows
that now.

**Guesses.** The marine's far side and roof, the lane past the yellow car, and how far the fence goes back.

**Left out.** Phone numbers, web addresses, the outboard maker's badge (its name is plain words), number plates.

## Inverloch: Dirty Three Wines, 64 Cashin Street (26 December 2026)

`town3d/inverloch-dirty-three.mjs`, from eight photos Rod took on 26 December 2026. None of them is in the repo. The model
had a plain white shed on a patch of gravel here. Now there's:

- **The street front:** chain-wire fence and gates, the garden bed of grey-green shrubs and golden grasses, the two tall
  black signs back to back, the low sign with the opening hours, and the red letterbox.
- **The cellar door:** the long low shed, black to the street and white down the side, with its glass doors, the window and
  its black awning, black and pale sails on black posts, lamps, cask tables, stools, pots and the OPEN board.
- **The yard:** dark gravel, and along the north fence racks of barrels, half-barrel tubs of shrubs, a stack of fruit crates
  and old barrel hoops hung on the posts. Pallets and a white bin stand by the front, tanks and more bins at the back.
- **Next door:** the brown brick office on the front of the big white shed over the fence.

The gates were shut when Rod was there. They stand open here so you can walk in, down the terrace and through to the back.

**How good it is.** All eight photos were lined up together. Along the fence and across the yard things are good to about
30 cm against each other and heights to about 10 cm; the whole lot could be a metre or two out across the street. The tall
signs are about 20 cm higher than in the photos, to clear the fence's top rail.

**Guesses.** The shed's far end and south side, its two far windows, everything past the terrace (tanks, bins, how far back
the yard goes), and the back of the office next door.

**Left out.** The phone number and web address, the winery's own lettering (its name is in plain words), the ute parked in
front, and the sign on the south neighbour's fence.

## Inverloch: the Family Carnival at the Recreation Reserve (26 December 2026)

`town3d/inverloch-carnival.mjs` is what stands still and `town3d/inverloch-carnival-rides.mjs` is what turns, from 98 photos Rod took on 26 December 2026 as it was being set up. None of them is in the repo.
That side of the reserve was bare grass.

- **The rides:** the big wheel, the teacups, the dodgems, the bungee trampolines, Go Gator, Crazy Wave, The Kraken and the Sizzler. They all go round but the bungee. They're to look at, not to ride.
- **Down the oval side:** Laughing Clowns, the Family Fun Game and the Toy Factory with their flaps up, the ticket van, and coffee and donuts. Feather flags, Australian flags, bunting, yellow and silver barriers.
- **There all year:** the black fence along Reilly Street with its gate open (the trees in front of it are `inverloch-reilly-verge.mjs`'s now: "the scout hall's corner", further down), the gravel round the oval and up to the car park behind the scout hall, and the crushed rock by the netball courts.
- **It's off until its button's pressed** (27 December 2026: "Inverloch: the carnival's off until you press its button", further down). For its first two days it went by the date instead.
- **How it was measured.** 38 of the photos were lined up together (2.7 pixels out in 2,000), so each ride is within about 80 cm of where it stood. Heights came off them too. The rides' steel threw the phone's compass out by up to 20 degrees.
- **Each ride has a measure of its own** (`WHEEL`, `CUPS` and so on: `F(u, v)`, u along its front, v out towards you), and stands level at the height `levels` gives it. The land here falls 2 m and more from the scout hall to the courts, more steeply than in life, so
  skirts hang lower on the downhill side.
- **What turns** is 18 shapes drawn as many times as they're needed (22,300 triangles, 17,800 on a phone), in the townspeople's own material, so there's no new shader and no picture. Where everything is comes from the clock alone, so everyone in town sees the same moment.
  It's worked out at most 30 times a second and only within 170 m (the wheel, which shows over the roofs, within 620 m), which takes about 0.1 ms. No listener, timer or fetch. It's all drawn once behind the loading screen.
- **Nothing goes through anything:** the Kraken's arms lift over its hut and sign, the Sizzler's cars clear their deck and fence, and the dodgems keep apart. `tools/test-inverloch-carnival.mjs` runs them for four minutes against everything that stands still. If you move
  a ride or change its size, run that first.
- **What it costs, when it's up:** about 15,000 triangles that stand still (13,000 on a phone) and 0.8 MB for what turns.
- **The What's on calendar** for the reserve stood where the vans are. It's just inside the gate now, and Go to puts you at the gate.

**Guesses.** The Sizzler is 3 m further north than it was, as the netball courts are a little nearer here. How fast each ride goes and which way, how high the Kraken's arms lift, the back of the Go Gator's track, the backs of the vans, the lattice under the dodgems' roof, and
where a few of the flags stood. The trees are 4 m nearer the fence than they are, because the town has a footpath where the real street has grass.

**Left out.** The cartoon characters painted on the real rides and signs (these are plain pictures of ours), the operators' names and phone numbers, prices, the safety notices' words, the crew's trucks and caravans, the tarps and cones, and visitors.

## Inverloch: The Glade's bush, and the tracks through it to the beach (26 December 2026)

`town3d/inverloch-glade-bush.mjs`, from 76 photos Rod took on 26 December 2026 and the state's aerial photo. None of them is in the repo. The Glade was one bare lawn from The Esplanade down to the sand. The real one stops at a wall of coastal bush.

- **The bush:** tea-tree, wattle, boobialla and saltbush, about 3.5 m high by the beach and 8 m by the lawn, from past the wooden stairs to the yacht club, with logs and leaf litter along its foot. You can't walk into it.
- **Track 1** is a tunnel of tea-tree by the old bare tree at the lawn's west end. It's the town's own path (`OLD`), which was within 2.4 m of the real one, so it hasn't moved, and neither have the people who walk it.
- **Track 2** starts beside the Soundshell, behind the beach's warning sign and the post marked 29, and goes down over three sleepers to the beach path. Wire and log rails both sides, timber edges.
- **The beach path** joins them along the top of the dune: a grey two-rail fence on the sea side, dry grass beyond it, and a small timber lookout with a seat along its rail. It runs on into the yacht club's path. You stand on the lookout's boards.
- **On the lawn:** the old bare tree and the big dark pine, the gum over the tables and the little one leaning out by them, two more tables and pads, a seat, the row of bins, four posts, two drains' grates, timber bollards along the footpath, and the Equinox Festival's board up by the road.
- **These two tracks were in `town.json` until 23 December,** off OpenStreetMap, and came out when Ash said of the lawn's paths "most of these don't exist". The photos show both, from the bush's edge on. Nothing's back on the grass.
- **How it's made.** What you look at is five cut-out bushes and clumps and a treetop, drawn once and used about 3,000 times, two triangles each, turned this way and that. Behind them is a dark sheet, so you can't see through, and plain lumps of leaves where it's tall and in the middle (478, for looking
  down on). Trees are made the same way. To move an edge, change `BUSH` and `FACES` (a face is where you see it from: walk it with the bush on your left).
- **`SEED`** rolls its dice. It's a number where no two cut-outs land on the same plane and flicker. If you move anything, run `tools/test-inverloch-glade-bush.mjs`, and if it says two do, try the next number.
- **What it costs:** 28,000 triangles (22,400 on a phone) with no new kind of piece, and 128 more rows on the second signs picture. Looking at The Glade there's 2 to 5% more to draw. The list's limits went from 434,000 to 462,000 triangles and from 1,280 rows to 1,408. It all goes behind the loading screen:
  no listener, timer or fetch.
- **Moved out of its way:** the kangaroo (`INV_ANIMALS`), which stood in the middle of it, is up on the lawn by the old tree. The golden plane's spot at The Glade (`roam`) is on the flat top of the lawn, and its other one near here, which had Rainbow Park's playground built round it, is on the grass by
  Ramsey Boulevard. The yacht club's scrub starts at the end of this (`WAY_IN` in `inverloch-yacht.mjs`).

**Guesses.** Which bush stands where inside it, and how high (by eye off the photos). West of track 1 it's off the aerial alone, and stops at about -86, short of the koalas' gum: the real one goes on to the car park. The phone's compass was out by up to 30 degrees on the lawn, so the tables, posts and trees there are
where the photos and the aerial agree, to about 2 m. The steps go down 45 cm in life. Here the dune is a touch higher than the track, so the sleepers lie nearly level.

**Left out.** The graffiti on the Soundshell's back wall, the sponsors' logos and the web address on the festival's board, the red paint marks on the grass, and people. The Soundshell and the two shelters are as they were: the real Soundshell has a ramp with steel rails up its west side, and the Lions' shelter has
a plain grey gable and a tall flue.

## Inverloch: The Ripple's corner (26 December 2026)

`town3d/inverloch-ripple.mjs`, from 28 photos Rod took on 26 December 2026 and the state's aerial photo. None of them is in the repo. The ketch, the Rocket Shed, a boardwalk and the yacht club's old shed were here before, by eye off Ash's photos of 14 December (`invEsplanadeHeritage` in `app.html`, which only
builds the Lions' shelter in The Glade now).

- **The ketch:** 16.7 m along the rail and 4.8 m wide (she was 13.2 by 3.5, up on props), down in her bed of wood chips, with her planks, black strip, deck boards, hatches, tiller, booms, bowsprit and rigging. You can't climb on her: there's a sign.
- **The deck:** in from the footpath past two white posts, up one ramp to the corner, then either along the landing to the Rocket Shed's doors or up the second ramp to the platform. Red-brown rails with a steel tube on the ramps, two benches, eight history boards, two lights. The rails keep you on it. The landing's only
  90 cm wide, so its rails stop you 12 cm later than the others do.
- **The sheds:** the Rocket Shed is two metres from where it was, with its sign, louvre and cross on the gable. The Work Shed is beside it, with the ship's wheel and the banner along its roof, and red pickets round to the deck.
- **The yacht club's old building:** pink-brown blocks on a stone foot, white boards in the gables, wire over the windows, the porch you can stand in, its poster and noticeboard, the two pennants on the roof and the low roof behind.
- **The garden:** 65 tussocks, nine of them in the strip by the kerb, grey-green hedges, rocks and flagstones, an old anchor, 14 red-brown bollards and three black ones, two welcome boards and the flagpole. Bush and trees behind it all, and in front of the yacht club's round bushes by the car park.
- **`inverloch-scrub.mjs`** is The Glade's way of making bush (cut-outs with a dark sheet behind, and lumps where you look down on it), for any place to use. It rolls its own dice (`SEED`), so what's built before it doesn't change it. If you move something and the test says two leaves share a spot, try the next number.
- **How it was lined up:** 24 of the 28 photos fitted to the aerial and to each other, to about 3 pixels in 2,000, and then each looked at beside the same view in the town. Heights are over the footpath. The town's land rises half a metre from there to the sheds and the real ground hardly does, so each piece has its own
  level (`HIGH`).
- **What it costs:** 10,200 triangles (8,900 on a phone) with no new kind of piece, and 128 more rows on the second signs picture. The list's limits went from 462,000 to 472,000 triangles and from 1,408 rows to 1,536. It all goes behind the loading screen: no listener, timer or fetch.
- **The cards you can read** (`inverloch-landmarks.mjs`) are on the real ketch and shed now, and their pictures on the Inverloch Prime signs are new. "The Ripple" there stands you where you see all of her.

**Guesses.** The rigging past what the photos show, the small print and pictures on the boards (plain ones of our own), the backs of the sheds, which bush stands where, and how high. The car park's edge is about six metres further west in the town than in life, so the bush there is narrower.

**Left out.** The padlocks and cabinets' labels, phone numbers, web addresses, the plastic chairs, the emblems on the signs, and people.

## Inverloch: Thompson Reserve (26 December 2026)

`town3d/inverloch-thompson-reserve.mjs`, from 36 photos Rod took on 26 December 2026 and the state's aerial photo. None of them is in the repo. The cricket pitch in the middle was here before (`inverloch-thompson.mjs`). Round it there were two plain buildings and grass.

- **The new pavilion, as it was that day:** roof on, walls up, windows boarded, blue wrap and tan board over the blocks, red pickets in front and builders' mesh round the yard. **It's being built, so it'll change.** The part of `build` headed "the pavilion" is the one to redo when Rod sends the finished one.
- **The sheds and huts:** the clubs' two sheds, nine huts and containers, the gravel in from the highway and round the oval's north-east side, and a white car parked by the nets.
- **The practice nets:** three lanes. You go in at the south-east corner, round a screen of wire and through a gate that stands open.
- **Round the oval:** white posts, bollards, the farm gate, goals, three light poles 28 m high and the phone tower, 42 m.
- **The BMX track:** the hill and the banks were in the land already. This is the dirt on them, the start gate, a seat and a table.
- **The bush** that closes it all in, made by `inverloch-scrub.mjs`. It has gaps where the town's walking tracks go through. `THIN` is a belt with less room behind it, by the south track.
- **Each has its own dice.** The bush's is `SEED`, and the weeds' is another, so moving a post doesn't move the bush. If the test says two leaves share a spot, try the next number.
- **The car park's bays** are in `inverloch-lots.mjs`. It was called the golf club's, and gravel. It's Thompson Reserve's, sealed, with 16 bays. In `tools/inverloch/lots.py` it's now last in the list and The Hub's has `spare=14`: which bays have cars in them goes by a bay's number, so without those two every car
  park after it would have changed its cars.
- **How it was lined up:** 24 of the 36 photos fitted to the aerial and to each other, to about 4 pixels in 2,000, then each looked at beside the same view in the town. The aerial is from before the old pavilion came down, so the new one's place is from the photos alone.
- **What it costs:** 13,400 triangles (11,600 on a phone) with no new kind of piece, and 128 more rows on the second signs picture. The list's limits went from 472,000 to 485,000 triangles and from 1,536 rows to 1,664. It all goes behind the loading screen: no listener, timer or fetch.

**Guesses.** The pavilion's back, how far north its low wing goes, the backs of the huts, what's behind the nets, how high the bush is, and the start gate at the BMX track.

**Left out.** Company names and phone numbers on the huts and signs, the clubs' badges, the maker's name on the wrap, graffiti, and people.

## Which iPhone it is, and Inverloch lighter on one (26 December 2026)

Ash: "Moorooka and Inverloch are crashing on iPhones. We may need to detect the device on load and load the appropriate graphics setting". Moorooka's half is "Moorooka opens light on a phone", above. This is Inverloch's, and the detecting.
The crash notes had it closing twice that night on an iPhone with its graphics fixed on High, 6 and 25 seconds in, with no error: the page ran out of memory. Safari may close a page from about 1.5 GB, and it counts what the graphics chip holds.
On a simulated iPhone 17, by Apple's own count (`tools/memory/README.md`), page and graphics together, 15 s after you're in (the middle of what each was opened):

| | before | now |
|---|---:|---:|
| Auto, the 15 Pro and later | 1,160 MB | 1,100 MB |
| fixed on High | 1,220 | 1,180 |
| Auto, a `middle` one | 1,160 | 1,110 |
| Auto, an `older` one, on Low | 1,160 | 1,060 |

**It leaves the pictures on the graphics chip out**, as a Mac keeps those somewhere else, and a real phone counts them. By what's sent, those are 224 MB before, and 156, 125 and 109 now on a `newer`, `middle` and `older` one. So it's 10 to 15% lighter in all. It helps. It isn't half, as Moorooka's was.

**Which iPhone.** Safari won't say how much memory a phone has. `window.anPhone` works it out as the page opens, from the size of the screen and whether it can play AV1 video, which only the 15 Pro and later can. It's read once: no fetch, timer or listener.
`?phone=older` (or `middle`, `newer`) on a town's address shows what another one gets, on anything. The crash note has it as `ph`.

| | which | Inverloch's signs painted at | Auto goes to |
|---|---|---:|---|
| `newer` | the 15 Pro and everything since (8 GB or more) | 75% each way | Medium |
| `middle` | 14 Pro, 14 Plus, 15, 12 and 13 Pro Max (6 GB) | 60% | Medium |
| `older` | the rest (4 GB or less, and the 14, whose screen is a 13's) | 50% | Low, in every town |

An iPad, an Android phone and a computer get what they always did. A level fixed in Settings is kept, whatever the phone: Settings says when it's more than Auto would use. A crash still doesn't lower anything (Ash, 14 December: "A crash shouldn't decrease graphics").

**What makes it lighter**

- **Smaller signs** (`lighter` in `townModelPair`), made smaller as each is handed over. A name over a shop is painted at 150 to 200 pixels to the metre and has some to spare. A wall or a shopfront painted at 40 hasn't, so `fine` works out which it is and `least` stops it
  going under 80 (60 on `middle`, 50 on `older`). Moorooka's are painted small to start with, in `townShops`, and Logan has none.
- **Each picture is emptied once it's been sent** (`letGo`), as Moorooka's are, but only after the whole batch has gone: two pieces that come together can have the one picture on them, and the second came up blank. If they lay it on the same way they share
  the one copy on the graphics chip too (the main street's shop signs, 12 MB).
- **The weather's own Inverloch, under the town, has its pictures painted in the page** (`anOnce`). There are 36 MB of them, they stay, and an iPhone held each three times over. Nothing's let go of there: that was #1183, which came out on 14 December.
- **Two loops made 3 GB of short lists between them for nothing** as Rod's places were built: each surface held up against every one laid after it, and every kerb in town against each of them. They look at what's near first now. That step takes 2.7 s, not 3.8,
  and what's laid is the same.

**Keep in mind**

- **A picture that the next town uses again has to say so** (`townKept(picture)`, or `kept = true`), or it's blank the second time the town opens. If one's missed the console says "a picture was emptied once it had been sent, and is handed over again".
- **What's left is spread out**, and it's in use: 450 MB of ordinary page memory, 135 of number lists (30 of them kept by `join-parts.mjs` in case a joined piece moves), 120 of compiled code, and 250 of shapes on the graphics chip. What would bring it down a lot more is
  leaving some far-off places out on the older iPhones: 25 of them came to about 290 MB in Safari's engine on Linux. That's Ash's call.
- **Small pieces cost more than they look.** An iPhone rounds each list on the graphics chip up to 16 KB: 5,200 of them, 195 MB, take 253. One list for each small shape, not three or four, would save about 19 MB, for a change to the model. Not done.
- **Tried, and no use:** gathering the model's shapes in tight lists of numbers rather than plain ones (the same peak), and prompting the engine to clear up (a frame that comes and goes, big lists made and dropped): it does it by itself within 10 s, and gets no lower.
- The town's the same: every triangle was compared with the version before, at phone size on Medium and on a computer on High.
- Tests: `tools/test-inverloch-which-iphone.mjs` (every iPhone's size, what a sign comes to, what Settings says) and `tools/test-inverloch-lighter-load.mjs`.

## Moorooka: a kerb round the roundabouts and the dead ends (26 December 2026)

Ash, of the list of what to do next (kerbs round the outside of the roundabouts was on it): "Keep going". The model lays each street's kerb and rounds the corners between two of them. Anywhere else it stopped, so the outside of all 13
roundabouts was bare grass, and so was the end of every dead end. 26 km of the town's road edge had no kerb. 6 km of that has one now, in 529 pieces: 43 round the roundabouts, 91 dead ends, 106 odd corners and islands, 289 gaps.

- **`tools/moorooka/bare_kerbs.py`** takes each end of kerb that nothing's joined to and follows the edge of the ground's asphalt to the next one. The kerb is the smoothest line that keeps to that edge: 12 cm off it if it can, half a metre at
  most, 90 cm round a roundabout, where the edge came off a photograph and wanders. Then it trims the ground to the kerb, so there's no grass in the gutter or road behind it: 1,157 square metres. Its answer is `kerbLine` in `town.json`.
- **`tools/moorooka/bare_model.py`** has the model draw them (`?v=122`): last, each from the end of one street's kerb to the end of another, by the same code. So the driveways' low parts work on them too (88 more in `kerbDrop`), and there's one more thing to draw in
  the whole town and about 43,000 more triangles, all over it. `kerbs.py` knows about them as well.
- **Left as they were:** a way in to a car park (the edge turns in to it), streets that run off the map or on to a bridge, and six places where something else is over the edge (`NOT`, with why). The other 20 km is mostly car parks beside a street, and
  edges with a kerb a metre off.
- **Round each island** the road goes right up to its kerb: the photograph had some of them a metre or so off, so there was a sliver of lawn round the outside of the bricks (Cracknell Road's was the widest).
- **If a street or the ground changes there,** take the line out of `kerbLine` and run `bare_kerbs.py --write` again: it keeps the ones there are and looks at what's bare. After it, the list under "After any change to `surface/`".
- Nothing here loads or changes once you're playing, and no listener or page layout changed.
- `tools/test-inverloch-moorooka-bare-kerbs.mjs` checks that there's a kerb all along each, its back to the verge, joined at both ends, and that you can't walk out from any roundabout's middle and miss it except down a street.

## Moorooka: houses off the footpath and out of the road (26 December 2026)

The buildings' outlines came off a map drawn from above, a metre or three out in places, and the streets from another. So a front wall could stand in the middle of the footpath, or its roof hang out over the road. Ash has asked for three to be
moved off it ("It's on the road"), and thirty-odd more were shifted by hand to get them off the asphalt. 140 were still on the footpath or hard up against the kerb, 12 of them out over it.

- **`tools/moorooka/set_back.py`** measures every building against the kerbs as the model lays them (`kerb_lines.mjs`) and the footpath as it's painted. A front should be half a metre behind the back of the footpath, or 2 m from the kerb where
  there's none. It takes the front off in line with the street and leaves the rest where it is, so nothing runs into the house behind, a fence or a pool: 137 of them, by 1.2 m in the middle and 6 m at most (a shed). Three small ones moved back
  whole, as cutting them would have left too little. It writes `town.json`, and two flower beds in `yards.bin` went back with their fronts. Run again, it finds nothing.
- **`tools/moorooka/buildings.mjs`** says what the game does with each building in the list: left out, moved or styled (`MOO_STYLE`, and what the town's own pieces stand in for). `join_paths.py` asks it too now.
- **`MOO_STYLE` goes by where a building's middle is,** so 6 lines follow theirs, and 12 that only moved one are gone: `town.json` has those where they stand now. `beta/app.html` reads the same `town.json`, so its lines changed as well.
- **Two that the survey has twice** (`TWICE` in `moorooka-tidy.mjs`) changed together, so the first is still the one that's left out.
- **Ten footpaths that stopped at a wall** carry on past it (`join_paths.py`, 57 m). Eight still stop: six at a building or fence that's right, or has a front of its own on it, and two at old bus shelters, below.
- **Left as they are:** 16 with a shopfront or a sign of their own, which would have to move too (`OWN` in the script), a big shed that Dexter Street ends at, and one that's too odd a shape. And **the two old bus shelters with tiled roofs,** on
  Beaudesert Road by the park and Ipswich Road by the Liberty: they do stand across the footpath (Google's satellite picture, 26 December 2026), though the game draws each as a hut with no way in.
- No street, kerb or picture changed but 8 ground blocks, and there's nothing more to draw.
- `tools/test-inverloch-moorooka-set-back.mjs` checks that no building the game draws stands out over the road, and that every line in `MOO_STYLE` still finds its building.

## Moorooka: bin night (27 December 2026)

First on the list of what to do next that Ash said "Keep going" to. Inverloch got its own the day before (his number 8 there: "the right lids at the kerb each week"). Moorooka's bins stood beside the houses, where you hardly saw them. Now,
all of the day before a street's pick up and all of the day, they're at the kerb: the red one, with the yellow or the green, whichever goes that week. From 8 am on the day their lids hang down the back. (Those hours are Ash's, 27 December
2026: see "Inverloch: bin night". It was three in the afternoon until six the next evening, with the lids shut.) 4,227 of the 4,466 sets go out. Tap a bin on any day for the street's
next four pick ups. **Put the bins out**, on the card, shows bin night all over town whenever you like, and then **Empty them** folds the lids back.

- **The days are Brisbane City Council's,** from two of its open data sets, "Waste Collection Days: Collection days" and "Collection weeks" (data.brisbane.qld.gov.au, © Brisbane City Council, CC BY 4.0, read 26 December 2026). Most of
  Moorooka is Friday, Zone 1. The nine streets between Ipswich Road and the railway, and the railway's side of Ipswich Road down to number 1145, are Tuesday, Zone 2, like Yeerongpilly, Yeronga and most of Rocklea. The yellow bin goes in the weeks that are the
  street's own zone and the green in the others, and the zones take turns: Council's list says so up to the end of 2028, and the card says it's a guess after that. Bins go on public holidays too.
- **They go by address, and the town has no addresses.** So each set has the day of the street it's put out in (`DAYS` in `tools/moorooka/bin_night.py`), and the card says to look your own up, with a link. In six streets at the edges of the map
  half the houses have one day and half another: those 89 sets stay in, and the card says so.
- **`tools/moorooka/bin_night.py`** finds each set its place: on the grass behind the kerb, out from its own house, with 30 cm between the two bins (Council's rule), off driveways, footpaths, trees, poles, letterboxes, bus stops and next door's.
  Where the footpath comes right to the kerb they stand on the grass behind it, or over its edge if there's a fence there. It needs the street lights, read out of the running town (`window.anLampSpots`), and writes `yards.bin`: a day on each set of
  bins, and a row for each place at the kerb. **Run it after anything that moves houses, bins, driveways or footpaths.** 150 sets found no room and stay in.
- **`tools/moorooka/bin_model.py`** patches the model (`?v=123`), which asks `globalThis.anBinNight(day)` what's out as it draws each yard. A bin is a tapered one now, with a lid that hangs over and wheels at the back, to the property's side at the kerb.
  It was a box: 28 triangles, for 10.
- **`town3d/moorooka-bins.mjs`** has the calendar and the card. A bin beside the house and the same one at the kerb are never both there.
- **If a stick drops:** nothing's loaded once you're playing, and there's no new listener. The bins go out or in as the town's built, by the clock. The one thing that happens in play is after you press Put the bins out (or Empty them): the yards near you are drawn
  again, one a frame, as they are when you walk up to them, and never while a thumb's on a stick. So it isn't a suspect unless you've pressed that.
- **When Council's days change** (its list is looked at every two years, next in November 2027): read the two data sets again, change `DAYS`, `CHECKED` and `LAST`, run `bin_night.py --write` and raise the `?v=` of `moorooka-bins.mjs`.
- `tools/test-inverloch-moorooka-bins.mjs` checks the calendar against Council's weeks, that every place is off the road, off the driveways and clear of the next, that the model draws each bin where the card looks for it, and that nothing in one flickers.

## Moorooka: what's on (27 December 2026)

Next on the list Ash said "Keep going" to: "A what's-on calendar, like Inverloch's". A calendar on a post stands at each place with something coming up in the next 45 days: the community centre, the Clubhouse, Veterans Park, Yeronga Memorial
Park and Tarragindi Recreation Reserve. It shows the day of the next one. Tap it for what's on there, the dates and times, and a link to each. The next six are near the top of Go to, and in Sky view they're a layer, under Events in Layers.

- **The events are Hey Moorooka's** (`moorooka-ai/data.js`), each checked on the council's page or the organiser's on 23 December 2026. `node tools/moorooka/whats_on.mjs --write` puts the ones at a place on the map into `moorooka-whats-on.mjs` and
  raises its `?v=` by itself. A test fails if the two lists don't match, so changing the guide's events means running it. The guide's list runs to the end of March 2027. Nobody's phone number comes across: the card says you have to book, and
  the event's own page says how.
- **To add a place,** put it in `PLACES` with what the guide's list calls it (`where`), then run the script. Not there: Shaftesbury Street Park, just off the top of the map, and the libraries and the showgrounds, which are further.
- **The calendars and the card are Inverloch's** (`inverloch-whats-on.mjs`, `?v=6`), given a town of its own. Three things are Moorooka's: its model can't hand a piece back once it's made, so there's one piece for each calendar and it's shown, hidden and
  made bigger by where it's put; in Sky view each goes up its post as it grows, over the place's name instead of behind it; and a class that's on for more than four weeks running says "Thursdays, 7 Jan to 25 Mar" (Inverloch's would too).
- **Light:** five small pieces and one picture, about 0.1 MB, made as the town opens. Nothing's fetched, no new listener, and nothing changes while a thumb's on a stick.
- `tools/test-inverloch-moorooka-whats-on.mjs` checks the list against the guide's, the dates by Brisbane's clock, each link, and that every calendar is off the road and out of the buildings.

## Moorooka: straight edges (27 December 2026)

Ash: "Add anything missing to moorooka prime. Fix bugs/ make better". In 120 street views taken all over town, the thing wrong in nearly all of them was the same: the side of every footpath wobbled. The ground pictures were worked out from a map of dots 20 cm
apart, one kind to a dot, so an edge that isn't square to that map went along it in steps, 10 cm or so out one way and then the other, every metre or two.

- **`tools/moorooka/straight_edges.py`** (its working part is `straight_edges.c`; it needs `gcc`, takes five minutes and says how at the top) finds every edge as the game draws it, 79,000 of them, and draws each as one line. How long a stretch is evened out is worked out at
  each point: several metres along a road, a few centimetres at a corner, the most that keeps the line within 13 cm of where it was. No dot that was more than 10 cm inside what it's on has changed. Then the pictures' distances are measured again from the lines.
- **A road's edge runs straight on past a driveway,** or anywhere else a third thing meets it: the two that carry on are one line.
- **Gone with it:** threads of bare earth thinner than a dot, drawn as a brown line between a road and a lawn (the worn earth between a kerb and a footpath stays), and specks of four dots or less.
- **`seam_model.py`** (model `?v=124`): where two pictures meet, every 206 m, a footpath crossing at a slant had a notch of up to 20 cm, and a row of pale dots across it. The shader carries each picture's edges on to the join now.
- **The pictures are 23.7 MB, from 26.3,** so there's about a tenth less to fetch as you move about. Nothing else about how or when they load has changed, there's no new listener, and the shader looks at one more dot only within 10 cm of a join.
- `town.json` is as it was: the kerbs were already smooth, and what the road's edge moved is under them.
- **It's the last thing to run on the pictures** (the list under "After any change to `surface/`"). A straight edge hardly moves, so running it again does next to nothing. `python3 tools/moorooka/straight_edges.py --only 8_7 --to /tmp/new` does one block, to look at.

## Moorooka: people walk on the footpath, not beside it (27 December 2026)

Found in the same look round the town as the straight edges: everybody out walking was on the grass, with an empty footpath next to them.

- **Why.** Each side of a street has a number in `town.json`'s `footpaths`, how far its footpath is from the kerb, and the model walked people 1.1 m further out than that. That was right when the strip was 2.2 m wide and the number was its near edge. Since 12 December the paths
  are 1.4 m wide with the number down the middle (`footpaths_osm.py`), so people were 40 cm off the edge.
- **`tools/walkers/on_the_path.py`** (model `?v=125`): where a side has a number, people walk down the middle. Where it hasn't, the shops being paved from the wall to the kerb, it's as it was. The walkers on the busy streets use the same lines (`walkNet`), so they moved too.
- **Measured** at 2,400 places in seven parts of town: on concrete 88% of the way, from 28%, and on grass 10%, from 70% (the rest is where a street's footpath bends away from the line the map has). Places with a tree, a pole or a bin in the way: 42, from 172.
- The Clubhouse kept them off its fences and garden because they came through a metre out (`noStroll`). They don't now, and it still suits: the middle of its footpath is clear.

## Moorooka: places with a story (27 December 2026)

Next on the list Ash said "Keep going" to: "tap-to-read landmarks, like Inverloch's". 14 places you can walk up to and read about: the state school, the station and how Moorooka got its name, the US Army's camp, the tram, the police station, the
old ambulance station, St Brendan's, Australia Remembers Place, the coastwatchers' panel in Feldt Street Park, Yeronga Memorial Park's honour avenue, the war workers' streets, Clifton Hill's streets, Ranchhod Arcade and the Magic Mile. A yellow
"Tap to read" sign hangs beside one from 25 m off, and a tap within 5 m opens its card. They're in Go to as well, under Places with a story, the six nearest first. Type history for more.

- **`town3d/moorooka-landmarks.mjs`** is the list. How it works is Inverloch's (`inverloch-landmarks.mjs`), which now takes another town's list and the day it was checked, and does without its boards if there are none. Both
  towns ask for the same copy: **raise the `?v=` in Moorooka's file whenever Inverloch's goes up.**
- **Everything a card says is from the sources it links,** in our own words, all read on 27 December 2026: Council's heritage pages, Queensland's wartime places, Queensland Places, the Navy, the War Memorial's Places of Pride, Monument Australia, the State Library, the
  Annerley-Stephens History Group, Must Do Brisbane and Wikipedia (its page on the school is the Queensland Heritage Register's own words). Where they disagree the card leaves it out. No private homes, though a few are heritage listed.
- **The spots are by a footpath,** near enough to the thing to look at it. `look` is where Go to's Jump stands you, always close enough that one tap opens the card. Honour Avenue and the domed memorial are just past the top of the map, and the card says so.
- **To add one,** put it in the list with at least one page it's from. The test wants it short enough for a phone, its spot within reach of its `look`, and 15 m from the next.
- **Light:** one sign and one small picture (512 by 128) for the lot, made as the town opens. Nothing's fetched, and nothing changes while a thumb's on a stick.
- `tools/test-inverloch-moorooka-landmarks.mjs`: 8 tests.

## Moorooka: an ibis and a brush turkey to be, and animals about (27 December 2026)

Ash: "Add anything missing to moorooka prime". Inverloch had got its animals the day before; these are Brisbane's.

- **`moorooka-animals.mjs`** has the shapes, sounds, numbers and places. How each is drawn, bent, moved and put about is `inverloch-animals.mjs` (`?v=3`), which takes another town's lists now (`install`'s `about`, `spots`, `gum`, `scene`, `blocked`). Inverloch's own came out the same
  to the last figure: 1,800 frames of all 13, old file against new.
- **The two you can be** are on `MOO_ANIMALS` in `app.html`, in Go to, and run by the same code as the kangaroo (`townCar`'s `zoo`). The ibis is by the bins at Luxworth Place and has a Honk. The brush turkey is by its mound in the community garden at Koala Park: it runs 27 km/h, flaps up to a
  roof (about 13 m) and no higher, sinks fast, and its third button is Dig, which is Dive in the air. It can stand on the mound (`heap`).
- **The ones about**, a day: 6 ibises of 12 spots, 4 brush turkeys of 10, 2 echidnas of 5 and 3 koalas of 11, shuffled by the date. The first on each list is there every day. An ibis flies off when you come up to it and a brush turkey runs, round anything solid. `keep`, the fourth number
  of a spot, is how far from it one may go: there's a street just past it. An echidna hunches down and hides its face within 2 m.
- **Why those.** Toohey Forest has koalas and echidnas (Council's page on Toohey Forest Park), and koalas have been seen in Moorooka itself. Ibises and brush turkeys are in most of Brisbane's suburbs.
- **The model needed a hook** (`tools/moorooka/live_part_model.py`, model `?v=126`). An animal is one mesh, bent by writing over its own lists. Inverloch's model hands the mesh back (`onMesh`) and uses the lists it's given; this one did neither, so at first the ibis stood with its wings out.
  A part with `live: true` gets it now, and nothing else does.
- **A koala's gum.** The trees here have no names, so a gum is known by its number of corners (144). If the model's trees are redrawn, change `GUM` in the module: with no match there's no koala, and nothing else breaks.
- **Inverloch's kangaroo had its knees on backwards**, found while bending the birds' legs with the same sum (`reachTo`). Its knees point forwards now and its heels are behind.
- **To leave them out:** Settings, Explore's parts (Ash's), "The animals you can be and the ones about town", then open the town again. No listener, fetch, timer or picture, and every mesh is made as the town opens. **Not confirmed on Ash's iPhone yet:** if a stick drops in Moorooka and not
  in Inverloch, read the stick log first (CLAUDE.md), then turn this off there before taking any code out.
- `tools/test-inverloch-moorooka-animals.mjs` checks how each moves, that they keep off the streets and out of the houses, that each koala's gum is real, and that nothing's drawn for the ones far away.

## Inverloch: Mitre 10, its yard, and Gas & Hire (27 December 2026)

`town3d/inverloch-mitre10.mjs`, from the 35 photos Rod took round it on 26 December 2026 and the state's aerial photo. None of them is in the repo. It takes the place of what was worked out from Street View: `invCapeviewFrontage` and `invWonthaggiWorkshop` in `app.html`
(they still run if this hasn't loaded), and Mitre 10, the hire trailers and the coffee van in `inverloch-estate.mjs`. It's on the estate's own grid: `u`, metres east of the middle of Cashin Street, and `v`, metres south of Wonthaggi Road.

- **Mitre 10:** the shed at its real size, 33 m wide and up to 95 long, with the roof running on over the yard on posts. The tall blue way in, glass you can see through, the signs, the gas bottle cages, three dark plums, and four coolers on the roof.
- **The trade door on Cashin Street is open.** Walk in round the end of the boom, past the shelves and out to the yard.
- **The garden centre and the yard:** the dark netting with its green band, four sails, two tanks, pallets of white bags, packs of timber, the wire and its shut gates, and the sign that sends you round to Cashin Street.
- **Gas & Hire:** the painted office, the workshop, the tall annex and the wall that says MECHANICAL REPAIRS over the orange containers. Behind the coffee van there's a way in to the hire yard, with six trailers, the scissor lift and the gas tank on its own trailer.
- **The service road:** bays with their lines on both sides (the far row, across from the shop, is new), and no line down the middle. `noDash` says where a street has none. Any place on Rod's list can export one now. The town's own kerbs are left out where the road runs straight on into
  the bays and the forecourt (`T.kerbs.leave`): their bank of grass lay over them.
- **How it was lined up:** 14 of the photos fitted to each other to about 2 pixels in 2,000, by the corners, signs and downpipes, and set on the map by what the aerial shows on the ground. Walls, doors and signs are where they are in life to 10 or 20 cm. **The land isn't:** Cashin Street falls
  1.7 m past the shed in the town and less in life, so the wall there is taller at its south end.
- **The lettering's blue is matched to the wall's** (`BLUE` and `BAND_`, and the way in's own pair). Change one and work the other out again, or each name sits in a box you can see.
- **Taps:** the shop's card opens on the way in, the wall either side of it or the trade door, and Gas & Hire's on its office or workshop. The van's follows the van. Go to's Mitre 10 is in front of the doors, where it was the middle of the shed.
- **What it costs:** 10,300 triangles (8,500 on a phone) with no new kind of piece, and the second signs picture is 2,048 rows, from 1,792. The list's limits went from 510,000 to 521,000 triangles and to those rows. The two old pieces and part of the estate go. It's all behind the loading screen: no
  listener, timer or fetch.
- `tools/test-inverloch-mitre10.mjs` walks to the doors, through the shed, round the yard and in to the hire yard, and checks that the walls and wire stop you, that the cars stand clear in their bays, and that nothing shares a spot.
- **One pole at the corner, not two** (Ash, 27 December 2026: "Remove random pole on road"). A second, bare one stands by it in Rod's photos, but the town's kerb runs inside where it was, so it stood on the road.

**Guesses.** What's down the yard past the gate, the shed's south end, the sheds behind Gas & Hire, what's on the shelves, and which cars are there.

**Left out.** People, number plates, phone numbers, web addresses, prices, cameras, and the makers' names and badges on the signs. The posters are made up.

## Moorooka: quiet sounds round town (27 December 2026)

Ash: "Add anything missing to moorooka prime". Trains rolled through in silence and so did everything else on foot. `town3d/moorooka-town-sound.mjs`, made the way Inverloch's are (`inverloch-town-sound.mjs`, `?v=2`, which takes another town's own sounds now: `more`, in `makeTown`. Inverloch's are the same).

- **What moves is heard as it goes:** the trains (a rumble by how near and quick, the wheels over a joint every carriage length, six pips of the doors once it's been at a platform for 7 s) and a car as it passes you. They're read off the scene (`life`'s carriages) and the traffic's own list.
- **By day:** rattle guns, hammers and air lines at 28 real workshops, cups at 19 cafés, a digger backing up and hammering where the station's being rebuilt, bowls on the Clubhouse's greens. **Of an evening:** plates at 12 restaurants and a murmur at three pubs. **All day:** the tick of the button at
  ten crossings, then its chirp and quick tick when it's time to go; and a hum within 95 m of the main roads.
- **Birds** in 19 clumps of trees: rainbow lorikeets, noisy miners, magpies and crows, the lorikeets all at once at dusk in two of them, a kookaburra in the bush at first light and dusk. Cicadas in Toohey Forest from November to March. At night, crickets and now and then a curlew. The town opens at midday,
  so set the time in Settings to hear those.
- **Every place is a real one:** the test holds the workshops, cafés, restaurants and pubs to the shopfronts in `app.html` (`MOO_FRONTS`). If a shop moves or shuts, it fails and says which.
- **How loud:** each was rendered on its own and measured, near enough, beside Inverloch's, which Ash asked to be "not loud". They're level with its chirps and whistle or under them. Half that in a car, less again in a race, and it falls away as you fly up.
- **Light:** no files, nothing decoded, no listener of its own. Made once, between thumbs, then a few short notes at a time, worked out 20 times a second.
- **The sound starts with your first tap on foot now,** as it has in Inverloch (`townSound(...)` in `app.html`: never under a thumb). It used to wait till you got in something. **Not confirmed on Ash's iPhone yet.**
- **The switch:** Settings, Time and graphics, Town sounds (`an3d-moo-sounds`).

Tests: `tools/test-inverloch-moorooka-town-sound.mjs`.

## Moorooka: brighter shopfronts in the shade (27 December 2026)

Last on the list Ash said "Keep going" to: "Brighter shopfronts on the shady side (I'd show a before and after first)". What the sun doesn't reach gets about a fifth of the light. That's right for the back of a house, and too dark for a shop under an awning or
facing away from the sun: the real ones have lights on inside and a pale footpath in front.

- **`shade`** is a number a piece can have when it's given to the model (`addParts`; `tools/moorooka/shade_model.py`, model `?v=128`): 2 is twice the sky's light on it, with the sun's left alone. So every colour stays the colour it was, and what's in the sun hardly
  changes. Adding light of the piece's own colour instead turned the awnings' undersides purple, as they're painted to look grey under the town's greenish light from below.
- **Who has it:** everything `moorooka-strip.mjs` draws (`SHADE`), which is Beaudesert Road's shops with their awnings and paving, and the other shopfronts in `app.html` (`shady`), all at 2. The rest of the town is as it was.
- **Light:** three more shaders, made behind the loading screen with the rest, and nothing more to draw, load or keep.
- `tools/test-inverloch-moorooka-shade.mjs`: 3 tests.

## Name tags are never cut in half (27 December 2026, Inverloch and Moorooka)

A place's name near the buttons along the top, or round the sticks on a phone, was sliced through by the edge of its layer (`clip-path` on `.inv-embed-labels`), and half of it hung in the sky.

- Both models have always been able to keep a name out of a strip of the screen (`setLabelObstacles`), as they keep names off each other, and `app.html` has always handed them the strips. Their handles didn't pass it on.
  `tools/town/label_obstacles.py` adds it (Inverloch's model `?v=59`, Moorooka's `?v=127`). Run it again after a rebuild. If a model clashes with main, take main's and run it again. Logan's always had it.
- `app.html` reads where the layer is cut off back from the page, so the phone's own bars count (from the Home Screen the top one adds about 60 px).
- No listener, timer or fetch: the models hide a name the same way they do when two would overlap.
- From 60 ways of looking in each town, at phone size: 7 of the 79 names showing were cut before, and none of 72 after. `tools/test-inverloch-label-obstacles.mjs`.

## Inverloch: the yards past the mini golf, and the track beside them (27 December 2026)

`town3d/inverloch-wonthaggi-yards.mjs`, from four of the photos Rod took round Mitre 10 on 26 December 2026 (29 to 32) and the state's aerial photo. None of them is in the repo. The town had one plain house there, and a bare paddock.

- **Harvey's**, the panel beater's: the slate-blue shed with its red oval and black board over the door, the shed behind it, and an open one further back on the left. The tip truck has a digger standing in its tray, with buckets for it along the wire, stacked red cages, and split red gum in a heap.
- **Along the front:** chain wire with barb on top, the big gates, and what hangs on it (kindling, firewood, earth moving, a FOR SALE strip and the shop's own banner, with two yuccas over it). Both gates were shut, on Boxing Day. **The wide one stands open here**, so you can walk or drive in.
- **The builders next door** (`inverloch-lucky13.mjs`): their fence has its long banners, and their gate and way in moved 2 m west to where these photos have them. Their sheds are slate blue: the grey they were painted looked brown in the town's sun.
- **The track:** off the footpath, past three posts, between the wire and the houses' paling fence, and into the bush. The posts, the fence, the power pole, the plums and 15 gums stand where the aerial photo has them.
- **The street:** a footpath from the builders' to the houses, grass and a kerb where the town had none, pale concrete either side of the way in, and no line down the middle (`noDash`).
- **How it was lined up:** the four photos fitted to each other and to the builders' shed to about 3 pixels in 2,000. What's on the fence is good to half a metre. The town's ground climbs about a metre to the back of the yard and the real one doesn't, so the sheds sit a little higher than in the photos.
- About 7,300 triangles (5,800 on a phone). `tools/test-inverloch-wonthaggi-yards.mjs` walks in at the gate, round the truck, to both sheds and down the track.

**Guesses.** The shed's back and sides, the one behind it, the open one's inside, and how high the trees are.

**Left out.** Phone numbers, number plates, the firewood man's and the digger's makers' names, the notices about cameras, and what's wrong with the cars. BUILT TO LAST on the builders' banner is made up: it has their number there.

## Inverloch: the bush across from Mitre 10 (27 December 2026)

`town3d/inverloch-cashin-bush.mjs`, from six more of the same photos (14, 15 and 19 to 22) and the state's aerial photo. It's the first thing you pass coming into town on Cashin Street, and it was an open paddock.

- **By the path:** a big old gum with two stems, brown and rough at the bottom and pale above, with its bark coming off in ribbons. The care home's blue and white sign stands in a bed of strappy plants with three cypresses behind it, and there's a sign asking you to keep to the tracks.
- **The belt:** 25 gums along the north side of the track. One has a long pale limb right across the way through, about 2.5 m up, that you walk under. A row of timber posts runs along the other side.
- **The care home** has a lawn and 11 trees round it now. The town had asphalt from its walls to the footpath.
- **The bus stop** on Cashin Street, with its flag and timetable.
- **It's set out from the town's own lines** (`TRACK`, `FOOTPATH` and `DRIVE`; the test checks they're still in `town.json`). In life the track runs about 5 m nearer the drive, so the belt starts 3 m north of the town's one.
- About 7,900 triangles (7,000 on a phone). `tools/test-inverloch-cashin-bush.mjs` checks that you can walk every path, that nothing hangs lower than 2 m over them, and that the lawn stops at the walls.

**Guesses.** How high the gums are, which way each one leans, and what's behind the first few.

**Left out.** The care home's and the bus company's badges, the council's name, a sticker on a post, and most of the bark and sticks on the grass.

**What both cost.** The list went from 518,500 triangles to 533,600 (418,000 to 430,700 on a phone), with no new kind of piece, and its second picture from 2,048 rows to 2,176. Its limits are 536,000 and those rows now. The estate leaves the yard's ground alone. It's all behind the loading screen: no listener, timer or fetch.

## Inverloch: strays, and how to look for them (27 December 2026)

Every parked car (1,780) and tree (22,370) was read back from the open town and checked against the walls (`T.invStatic.depth`, with the cars hidden) and the streets in `town.json`. Eight were wrong:

- **Cars:** one in the middle of the crossroads at 2226, -2653 and one across the road at -2900, 612 (`INV_CAR_TIDY`). At the caravan park on Goroke Street one was in a cabin and one through the fence: moved 1.4 and 0.9 m (`PARKED` in `inverloch-surfside.mjs`).
- **Trees:** two up through roofs and two in Albert Ruttle Drive (`STRAY` in `tools/inverloch/rods_trees.py`, which takes them out of `town.json`). If `town.json` clashes with main, take main's and run that again.
- `tools/test-inverloch-strays.mjs` fails if a tree in the town's list is ever in a road again.
- Moorooka was checked the same way: 3,314 parked cars and 9,590 trees, none in a road, and one tree touching the back of a roof (-276.75, -637.75), left.

## Moorooka: no give way lines in the middle of a bend (27 December 2026)

Lyon Street turns into Luxworth Street behind the shops, and it's one road. The town had a give way line across it from both sides, as if they met at a corner. The model paints one wherever a street ends at another of its own size or bigger, and a
road that changes its name at a bend looks like that to it. There were 25: Citrus Street into Mathilda Street, Mayfield Road into Strathfield Street, Skyline Avenue into Tennessee Avenue and the rest.

- **`MOO_BENDS`** in `app.html` has them, each a spot where one street's end meets the end of just one other. `anNoPaint` says there's no paint to do there, which the model already asks before it paints a line.
- `tools/test-inverloch-moorooka-bends.mjs` works the list out from `town.json`, so it says if a street changes and the list doesn't, and checks that no real corner lost its line.
- Less is drawn, and nothing else about loading or playing changed.

## Moorooka: Luxworth Place (27 December 2026)

The square behind the shops was a bare slab with the survey's two grey boxes on it, and Lyon Street's asphalt ran right up to the post office's back wall. It's now drawn from Google's Street View (September 2026, five places along
Beaudesert Road) and its 2026 aerial photograph.

- **`town3d/moorooka-luxworth.mjs`**, one of `MOO_PIECES`: the stage, the toilets, the long kerbed bed with its several-trunked tree, the memorial stone on the lawn, two lamps, two seats, the light pole, the drinking tap, seven trees,
  palms and shrubs. One mesh, 5,500 triangles, and one 1024 by 192 picture. What the survey had there goes by `gone` and `ownTree`.
- **The way in from the crossing** is in `moorooka-strip.mjs` (`luxworth`, `IN`): a gap in the bed along the road, with a green fence and a hedge each side. The trees along there have moved to where they are.
- **The blue sign** had a line on it that somebody made up. It says what the real one does now: Luxworth Place, and Manmeet's Paradise in English and Punjabi.
- **A 15th landmark, Manmeet's Paradise** (`moorooka-landmarks.mjs`). The square was named on 28 October 2017 after Manmeet Sharma, the bus driver killed at work on Beaudesert Road a year before. The words are from SBS News and Monument
  Australia, which agree. It's a real person's memorial: keep games, signs and jokes out of this square.
- **The ground** is `tools/moorooka/luxworth_ground.py`: the footpath and gardens along Lyon Street and round the bend, the paving, and the driveway behind the post office. It also takes that stretch off `kerbOff`, so the model lays its own
  kerb there. `bare_kerbs.py --write` then makes the bend's, but it finds 11 more all over town as well: only the bend's was kept, and the others want looking at. The driveway is on `ALSO` in `kerb_drops.py`.
- **Order it was run in:** `luxworth_ground.py --write`, `bare_kerbs.py --write` (the bend's only), `luxworth_ground.py --write` again (it trims to that kerb), `straight_edges.py --only 6_6 6_7 --write`, `off_new_paving.py`, `ground_sync.py`,
  `versions.py`. `scraps.py`, `kerb_drops.py --write` and `bin_night.py --write` each want to move a few hundred things all over town by 10 cm or so since the edges were straightened, so they were left for a change of their own.
- **Guesses:** the side of the toilets that faces Luxworth Street, the stage's floor, and where the stone stands and what it looks like. The only picture from that side is from May 2024. The real Beaudesert Road is 2.4 m further east than
  the town's, so what's near it has moved over with it.
- **`tools/flicker/check.js`** waits for the whole town now. It could start before the pieces were in: one go read 927 triangles here, where there are 21,000, and said nothing flickers.
- Test: `tools/test-inverloch-moorooka-luxworth.mjs`.

## Inverloch: inside The Hub (27 December 2026)

`town3d/inverloch-hub-inside.mjs`, from the 79 photos Rod took indoors on 26 December 2026 (not in the repo). The doors on both streets stand open, so you can walk in at A'Beckett Street and out at Reilly Street.

- **The visitor centre**, on the right as you come in: the jungle in its corner, the whale's cupboard, the glass case of fossils, the map of where they were found, the big hunter along the wall, soft toys, racks, the wall of brochures, and the counter.
- **The passage:** a strip of timber between white posts and two courtyards, with the bunting table, the bins, the old photographs and the big lady in the purple skirt. It opens on to a curved timber deck.
- **The hall's foyer:** the deadwood of the Amazon in its white frame, the glass shelves beside it, the paintings, the shutter, the stacked chairs and the long black seat.
- **The corridor** to Reilly Street, with its paintings, noticeboard and couch.
- **Shut:** the library, the offices, the toilets, the hall and the Community House.
- **How it was measured.** Seventeen photos of the foyer, the corridor and the passage were solved together (4.0 pixels out in 2,000) and six of the visitor centre (3.3). Both were set between the street doors, which the outside had. The passage came out 30 to 40 cm
  further east than the aerial photo had it, so the outside's moved to match. Going by its doors and power points the building is 5 to 13% bigger here than in life. The plan agrees with the aerial photo, so that was left.
- **The light.** The town has none indoors, and with the sun's shadows on a floor came out nearly black. So everything big in here goes on the sheet that undersides use (`K.roofed`), and `flat` on a wall from this file's own `on()` does too. On Low there are no shadows, and
  what faces north or east still catches some sun.
- **One run of luck.** Every place in the list draws its leaves from the same run of random numbers. One more leaf in a place shuffles every place after it, and two leaves somewhere else can land in the same spot: four shrubs in here put The Glade's trees wrong. So this place
  is last in the list, and the courtyards' extra shrubs are planted here and not in `inverloch-hub.mjs`. Put a new place after the others.
- **Flicker indoors.** `fights` in `tools/flicker/planes.mjs` looks for a clear line out into the open, so under a roof it finds nothing. Give it `{ reach: 1 }` for a room. `check.js` found 22 in here that the quick one had passed. There are none now.
- About 6,900 triangles (6,100 on a phone). The list went from 533,600 to 540,800 (430,700 to 437,200 on a phone), with no new kind of piece, and its second picture from 2,176 rows to 2,304. Its limits are 546,000 and those rows now. It's all behind the loading screen: no
  listener, timer or fetch.
- `tools/test-inverloch-hub-inside.mjs` walks the ways through it, spreads out from the passage to see that nobody can get out through the glass or into a shut room, and checks that the land doesn't come up through the floor.

**Guesses.** The ceilings' exact heights, what's under the visitor centre's tables, the backs of things, and the far end of the little passage by the offices.

**Ours, not copies.** The dinosaurs, the jungle, the whale, the paintings and photographs, the posters, the brochures, the shirts and the fossil map.

**Left out.** People, cameras, alarms, the fire gear, phone numbers, opening hours, prices, the council's badge, and what the plaques say.

## Moorooka: the three Moorooka Prime signs (27 December 2026)

Inverloch has had three signs since 26 December: what fun things there are to do, learn about the place, and twenty places with a story. Moorooka has them now, on the grass beside the vet in Durack Street, a few steps from where you start.

- **They're made up.** There are no signs there. It's the one piece of public grass by the start that's big enough, and you read them from the footpath. They're turned 45 degrees off the street, towards the corner, so all three show from there and
  from where you start. To move them, change `on`, `FACE` and `SIGNS` in `moorooka-prime-signs.mjs`, and the look in `moorooka-gps.mjs`. Not Luxworth Place: that's a memorial.
- **Four files.** `moorooka-prime-signs.mjs` is the boards and their picture, one of `MOO_PIECES`, and the same file does the taps (`signing` in `townModelPair`). `moorooka-prime-menu.mjs` is what they open: Moorooka's lists, fetched when you press
  one. How it all works is Inverloch's: `inverloch-prime-signs.mjs` and `inverloch-prime-menu.mjs` take another town's signs, pictures, lists, name and folder now, and Inverloch's own are the defaults.
- **Purple, 13 fun things**, each with a Go that puts you beside it: the plane, the helicopter, the drone, the pigeon, the three motorbikes, a joke for the vet's sign, the ibis, the brush turkey, the possum, the race and the T-rex. The planes and
  helicopters move from day to day, so the town's asked where they are.
- **Green**: the button tour, and a message to the team, which goes to Ash in the town's own mail. There's no video of Moorooka, so there's no button for one: `VIDEO: null` in `TOWN`.
- **Orange, 20 places**: the start card's six, then the 14 landmarks in the landmarks' own words. **A new landmark goes in `PLACES` too**: the test says so if it doesn't. New words here, checked that day: the vet's house (Brisbane's heritage register),
  the shops (the same, and Must Do Brisbane), the skate park and Pegg's Park (Brisbane City Council, Skater Maps, Brisbane Festival).
- **The pictures** are in `moorooka/prime`, taken in the town by `tools/moorooka/sign_pictures.cjs`. The race's and the T-rex's were taken by hand.
- **Cost:** one mesh of 1,800 triangles, and one picture 1024 px wide (576 on a phone), sent behind the loading screen. No listener or timer until a card's open, and nothing's fetched until then either: then it's 50 KB of words and code, and each picture
  (7 to 40 KB) as it comes into view.
- Tests: `tools/test-inverloch-moorooka-prime-signs.mjs`, and Inverloch's own still pass as they were.

## Inverloch: the Lions' barbecue shelter and the yacht club's corner (27 December 2026)

Rod, with ten photos: "SGYC Shed & Lions BBQ, Fix errors in the bushes & path details. Also Lions BBQ shed is wrong".

- **The shelter** (`inverloch-lions-bbq.mjs`) had been drawn twice, half on top of each other: a gable with a chimney in `app.html` (`invEsplanadeHeritage`), and the handoff's timber one in `glade-soundshell.mjs`. Both are out, and the
  second's shape is out of `glade-soundshell-mesh.json` (46 KB less). What they cleared from the model is still cleared (`INV_ESP_CLEAR`): it decides which colour every roof after it gets. The land falls half a metre across the slab, so grass comes up to it
  (`lawn`), which you walk up. Market day keeps off its roof by a copy of it, `LIONS_ROOF`.
- **The bush** (`inverloch-glade-bush.mjs`, `BUSH.east` and `CORNER`): the strip of bark that ran round it like a path is a hand wide now, and it goes right up to the shed. A face with `hedge` is one low leafy kind, higher by the shed. Its last face was
  written the wrong way round, so its dark backing stood outside the leaves: walk a face with the bush on your left.
- **The shed** (`inverloch-ripple.mjs`) was measured from the ketch's side before. From its west end the roof is 40 cm higher and as steep on both sides, with a chimney, and a second shed with a rusty roof runs back from it (`SECOND`).
- **The footpath runs right along behind the kerb** there, from the pines to the Ripple's garden, with no grass between. `WALKS` in `tools/inverloch/kerbs.py` says where (run it again after a change), the plan has a `walk` for each, and `inverloch-kerbs.mjs` lays
  concrete from the kerb down to the path. Every other kerb in town came out the same. The bollards are 2.66 m apart, as in the aerial, and carry on to the pines.
- **Rod's phone says some photos were taken with its widest lens (13 mm) when they weren't: they fit at 24.** Any photo with a focal length of 2.2 mm is like that. Compared with the town at 13, everything in it looks twice as far off. Its compass was up to
  17 degrees out as well, where its position was good to a metre. So where a photo has three or four things in it whose place is known, solve for the camera (position, heading, tilt and lens together): these came out within 10 cm.

- **The old one, still showing through it.** Rod, an hour after it went live: "Remove the model of the shed that is wrong. Only have the one shed correct shed". It had gone, but his browser had the new page with its own copy of the old `glade-soundshell.mjs`,
  whose address never changed. The Glade's six files, its mesh and four others had no version number. `build.py` gives them one now (`UNNUMBERED`), out of what's in them, and `tools/check-explore-pages.py` stops a build where anything a town fetches has none.

**Guesses.** The frame under the shelter's roof, the back of the barbecue, the far end of the rusty shed, which twig goes where. **Left out:** the people and cars, the badge (ours is a plain round sign with the club's name) and the notices.

## Moorooka Prime's front page, and being found (27 December 2026)

Ash: "Help more people find moorooka prime". On 27 December 2026 a search for it brought up our own pull requests on GitHub and not the town. Three things were in the way:

- **Google stops reading a page after 2 MB** (its own blog, March 2026), and the town's is 4.5 MB, most of it the game. All it could see was a loading screen.
- **Nothing called it Moorooka Prime.** The page said "3D model of Moorooka", from "Moorooka News".
- **Every copy said it was really on github.io**, so moorooka.prime3d.au, the address people are given, told Google to ignore it.

What there is now:

- **A front page**, <https://moorooka.prime3d.au/moorooka-prime/>, 72 KB, for people who don't know what this is yet and for anything that reads instead of plays: find your street, the 13 things to do, the 20 places with their stories,
  a few answers, a Share button and a poster. The town's own addresses still open straight into the town.
  `tools/moorooka/front_page.mjs` writes it (`local/moo/front/page.html`). It has none of its own lists: it uses the signs' (`moorooka-prime-menu.mjs`, `moorooka-landmarks.mjs`), so **run it again after changing those**. Its test says so if you forget.
- **Find your street**: 312 streets, 145 of them in Moorooka, each a link to a clear spot on the footpath about half way along (`?at=`, as the short links use). `tools/moorooka/street_spots.cjs` finds the spots, with the check the short links have for something in
  the way, and writes `local/moo/streets.json`. Fourteen that only just touch the edge of the map have nowhere to stand, so they're left out.
- **The town's page has its own name, words and address** (`PRIME` and `prime_head` in `build.py`), and so do the links the town shares and the short links. Inverloch got its entry later the same day ("Inverloch Prime goes by its own name", below) but has no front page yet. Logan is as it was.
- **`robots.txt` and `sitemap.xml`** at the top of the site, and a key for IndexNow (`INDEXNOW`), which is how Bing and DuckDuckGo are told a page is new. Google takes neither that nor a nudge: it wants Search Console, which needs Ash's own Google account.
- **The picture** on shared links, the page and the poster is the vet's sign with our own words on it, at 8 in the morning when the sun's on it (`tools/moorooka/front_pictures.cjs`). Only the test browser's copy of the sign is changed. Put `share` in `PRIME` up one
  when it changes.
- **The poster** is one A4 page (`tools/front_poster.cjs moo`). Its code opens the front page with `?from=poster` on the end. **Posters that are up can't be changed, so keep that address working.**
- **Inverloch's poster** is the same page with its own picture and words (`tools/front_poster.cjs inv`; Ash, 27 December 2026: "do the same poster but for inverloch"), at <https://inverloch.prime3d.au/inverloch-prime/inverloch-prime-poster.pdf>.
  The picture is the Rotary clock at five in the afternoon, with the kangaroo stood beside it (`tools/inverloch/poster_picture.cjs`). Inverloch has no front page yet, so its code opens the town itself: <https://inverloch.prime3d.au/?via=poster>. Keep that one working too.
- **How they found it**: a visit's note has one more word in it, such as google, facebook, poster or hey (Hey Moorooka), from the link they used or the site they came from (`usageFrom`). Never which page. Settings, Usage adds them up for the last 7 days, and the
  Privacy words say so. Before this, the 61 or so people who'd opened Moorooka since 2 December were mostly on the 2nd and 3rd.
- **Hey Moorooka** calls it Moorooka Prime and links to moorooka.prime3d.au. Its chat only knows once the new `worker.js` is pasted into Cloudflare.
- Tests: `tools/test-inverloch-moorooka-front.mjs`, and `tools/check-explore-pages.py` looks at the built pages.

## Inverloch: the information shelter and beach track 27 (27 December 2026)

Rod sent a picture of ours in Rainbow Park with "Information shelter is not located here." It's 25 m further south, on the grass between the shared path and the foreshore's bush (`inverloch-info-shelter.mjs`).

- **Where it is**: its roof is on the state's aerial at (-105.4, -135.3). `rainbow/33`, `35` and `37` were solved for their cameras (see the section above), which gives the blue seat, the long picnic table, the shared path's sign and the edges of the path
  within about 40 cm. The path we had already fits.
- **The bush** stopped at x = -90, so it's carried on 30 m west with `inverloch-scrub.mjs`, on both sides of a sandy track (`TRACK`) from the path to the beach. The Glade's west end has no face now: the two run into each other. `cut` works out how far short
  of a corner the dark sheets behind two faces stop, so they meet there and you can't see between them. Litter is laid under the whole of it, which is what shows between the bushes from a drone.
- **Three open gums** (`gum`): a trunk that forks into arms with a tuft at each end, about 150 triangles, for a tree you can see the sky through.
- **The animals** that lived where the bush is have moved: a gull to the grass by the table, a wombat past the bend in the path, and the koala's gum is looked at from the west (`inverloch-animals.mjs`).
- The model's own trees there are taken out by `clearings`, not `town.json`, so nothing else moves.
- **The stray table** (Rod, later that day, with another picture: "Picnic table & Information Shelter are not located in these positions. Delete them"): the one at (-94.6, -166.6), from 26 December, is gone from
  `inverloch-rainbow-park.mjs`. His photo of that spot (`rainbow/26`) has bark, rocks and trees there. Only the table's 156 triangles went.

**Guesses.** Where the track goes once it's in the trees (it comes out where the aerial has a gap at the top of the beach), the bush's west end (it really carries on to the point), how far back the gums stand, and what's on the boards, which is made up.
**Left out:** the small sign you can see inside the track, and the fallen branches.

## Inverloch: the Lions' stall on market day, and its volunteers (27 December 2026)

Rod sent ten photos of the Lions' stall at that morning's market, "Create a model and place on position", and five of the people, "to clone into avatars for use at the market" (`inverloch-lions-stall.mjs`). It's on site 43 of the Lions' map, and
goes up and comes down with the other 64 when the Market Day button's pressed (`glade-market.mjs`).

- **Where it is.** Four photos from all round it were solved together, for the four cameras and the marquee's corners at once. It's 3 m by 6 m, its middle at (-9.11, -194.42), and turned 9 degrees from the way the map has the site. The tables, the
  trailer, the barbecue, the boards and the bins were then read off the photos in the marquee's own metres (`at(a, b)`), to about 15 cm.
- **The lawn's not level** (23 cm across the marquee), so each lot of things stands on its own level (`level`), and the marquee is half way between level and the lawn, with its legs let out to suit.
- **It has its own kit** (`placesKit`), made when the market goes up and let go of when it's packed away: about 5,900 triangles (4,900 on a phone) and one picture. That takes about 50 ms here, on the press.
- **You can walk in under it.** What stops you is the trailer, the tables, the posts, the bins and the people (`SOLID`), not the whole site. The button won't put it up while you're standing where one of them goes.
- **The people** are built in place, about 350 triangles each. Three right arms are pieces of their own and turn at the shoulder (`turn`): two cook, and one waves when you're within 11 m. `market.frame` is asked every frame from the button's, works them out
  30 times a second and only within 60 m. Nothing listens or fetches.
- **They're nobody in particular.** The photos are of real volunteers and the site's public, so they aren't copies: the club's blue shirts, caps, a hoodie and a hi-vis vest, mixed up, with no faces or names. The badge is a plain one with the club's name.

**Guesses.** How the lids fold, what's in the boxes, the marquee's inside. **Left out:** the marquee's sponsor, the fruit stall and the truck next door, and the walking frame.

## Inverloch Prime goes by its own name and address (27 December 2026)

Ash asked how people could find Inverloch, and said yes to Google and shared links using its name and its prime3d.au address. The town was "3D model of Inverloch", from "Coastline News", and every copy of it (inverloch.prime3d.au too) told Google its real home was on
github.io. Its share picture came from there as well, so it would have gone from every link if the repo went private.

- **It has an entry in `PRIME`** in `build.py`, as Moorooka has: its name, title, words, address and picture, and what it is for Google (`prime_said`). The town's page, the five links the game shares, the 33 place links, the plain `/inverloch/` page and the old T-rex invite
  (`every`) all use it. It's in `sitemap.xml` and `robots.txt`. Moorooka's plain page and T-rex invite still say Moorooka News: `"every": True` in its entry would do them.
- **The picture** is the Rotary clock, the war memorial and The Hub from across the road, with "Inverloch Prime" over it. To take it again: `tools/inverloch/share_shot.cjs`, then `python3 tools/share_cards.py inv`, then put `share` in its entry up one.
- **Links shared from Inverloch always go to inverloch.prime3d.au** (`townShareUrl`), from the copy on GitHub and the iPhone app as well. The other towns' stay on the copy you're on.
- **Not done:** Google only reads the first 2 MB of a page and this one is 6.9 MB, so it gets the name and the words at the top but none of the town. A front page like Moorooka's would fix that. Google Search Console needs Ash's own Google account.
- `tools/check-explore-pages.py` looks at all 41 pages in every build: the name, the address, and that the picture's there.
- **A poster's scans are counted.** A place link passes on its `?via=` (`share_page`), so <https://inverloch.prime3d.au/dinosaur?via=poster>, the code on the visitor centre's poster, shows as "poster" in Usage. Any plain word of 2 to 12 letters does, so another poster can have its own.
- **Six pictures in 4K** for anyone writing about the town, in `town3d/prime/pictures/` (Ash: "Make sure screenshot are of high res impressive things"), such as <https://inverloch.prime3d.au/town3d/prime/pictures/inverloch-from-the-air.jpg>. Nothing in the town loads them. Taken on
  High, with the stalls up, from (x, z, height, yaw, pitch, lens): the air -226, -628, 78, -2.708, -.233, 60; the carnival from above -158, -572, 33, 2.741, -.276, 64, and on foot at -171.5, -538.6, yaw .24, pitch .14, 66; market day 3, -229, 17.5, -3.063, -.221, 64; the jetty 404, -52, 44, 1.011, -.102, 56;
  and the Qantassaurus at Eagles Nest, where he'll follow you. No shop's sign is close up in any of them.

## Inverloch: the carnival's printed banners, and the gravel drive (27 December 2026)

Rod, with four photos: "Inverloch Family Carnival - Some minor signage improvements" (`inverloch-carnival.mjs`, whose own section is above).

- **The banners** (`BANNERS`) are on temporary fence round the corner by the netball courts: one down the drive and round the bend, 21 m, and one behind the courts' seats, 19 m, with plain mesh and the FREE ENTRY sign between (`MESH`). They're one design
  in two pictures, `fairground` (the fair in black) and `familybanner` (the oval and the name), laid end to end along the fence (`printed`). The two photos from the courts were solved off the seats, whose places are known, and the two from the drive off the
  big wheel. The north end of the first is 3 m east of where they put it, so the town's people can still walk the drive.
- **The drive** (`DRIVE`, `DRIVE_EAST`) is off the state's aerial: dark gravel from the oval to the pavilion's front, from the club rooms round to the scout hall. The town had a 3.8 m tan track there (`TRACK`), which `clearings` takes out with `roads: true`. It's
  there all year.
- The second signs' picture was full, so it's 128 rows taller (2,432): 1 MB more on a computer, under half that on a phone.

**Left out:** the operator's name and logo (the oval says Inverloch), the trucks behind, and the oval's own fence.

## Inverloch: The Nest's front, square and off Rod's photos (27 December 2026)

Rod sent six photos of 1A Williams Street: "Update model of front of building. Sunni Rae is on RHS. LHS shop is for lease. Aerial view - Building is a rectangle. The front face is at right angles to the side walls, not
at an angle as currently modelled." It's the block "1A: The Nest" in `inverloch-williams.mjs`.

- **Where it is.** The side walls haven't moved: they're off Rod's photos of the back, 24 December. The front goes square across them now (`FRONTS.nest`, 12.9 m), so its north corner is 2.8 m further out and its south one 0.7 m further back.
  `inverloch-lane.mjs` draws the side walls, so it has the same two corners (`NEST`), and a test holds the two together.
- **Its sizes** come from four of the photos lined up with each other. Downstairs is set back 1.1 m in the middle (`NEST`: the front along the ground), with a glass door across each corner: the empty shop on the left with its FOR LEASE board,
  the doors up to the offices in the middle, Sunni Rae on the right. The floor in there is level and the path climbs, so there's a step at the bakery's end with a steel rail along it. Upstairs there's a balcony at each end, 3.3 m deep, between two
  bands of timber that curl round into the white wall.
- **Heights** are over a line 4 cm under the ground at the north corner. The top is 22.05 m up, so the back and sides (`HT` in `inverloch-lane.mjs`) came down 20 cm to meet it.
- **The kerb** comes in with the north corner, 1.3 m at most, all the way to the church's driveway (`west` in `invCentreFootpaths`, `app.html`). That leaves 2.2 to 3.2 m of footpath and bays 4.8 m deep. There's more of both in real life, 3.3 and 5.7 m:
  the street's wider in the town than it is.
- **The loading zone** is from the bakery's tables to the middle of The Nest, then four bays where there were six: a yellow line 1.6 m off the kerb, strokes in to it, and a hatched corner at the first bay. `bays` has a `from` for which white line to start at.
  The model lays the bays over the ground in bits, so `lies` puts the paint over both the bays' own flat face and the ground's shape. The three signs along the kerb are as Rod's photos have them.
- **Who walks there:** line 144 of `inverloch-walks.json` goes round the new corner. The three cards' fronts are in `inverloch-shops.mjs`.

**Guesses.** What's in the empty shop (dark glass), the plates on the middle doors, the clothes, and the roof. The ring over the name is a plain one of ours, not their logo.
**Left out:** the agent's name and number on the FOR LEASE board, the web address, the cameras, and everybody in the photos.

## Moorooka: the park shelters that were grey boxes, and Yeronga Park's pools (27 December 2026)

Part of Ash's "Add anything missing to mooroooka prime. Fix bugs/ make better". The survey has a box for every picnic shelter and nothing about what it is, so in four parks they stood there as plain grey blocks. Those are drawn now, at the end of
`moorooka-playgrounds.mjs`, and the model leaves its twelve boxes out (`GONE`). And where Yeronga Park Pool should have been there was only lawn.

- **Where they are**: the survey's boxes for the shelters, and its laser heights. Everything else is measured off Google's satellite view (its imagery is marked 2026), put on the town's metres by the buildings beside it, at 7.4 to 7.55 pixels a metre. Measured that way the
  long pool comes out at 49.95 m, so it's about as good as it can be.
- **Koala Park**: the rotunda. **Toohey Forest**: Mayne Estate's two roofs, barbecue and notice board, and over the hill three more shelters and the toilets. **Yeronga Memorial Park**: the playground on its red rubber, the pale roof beside it, two shelters in the trees and the hut by the
  children's pool. **Clifton Hill Peace Park**: the six-sided hut, its barbecue and two sails.
- **What's a guess, on purpose plain**: only Mayne Estate's dark roof and notice board are in anything recent from the ground (Street View, September 2026). Nothing newer than 2024 shows the rest, and Ash's rule is to leave older pictures alone unless he says so. So what's under the other roofs and under Peace Park's sails is plain,
  the two roofs in Yeronga's trees are a made-up green, and so are the toilets' walls and doors. If he's happy to use the older Street View (Yeronga and Peace Park are June 2022), they could be done properly.
- **The pools** (`pool`): the ground can't be dug out, so the water's 7 cm over it and the concrete round it a step up, level all the way round. Each lane's line is let in between two strips of water, so nothing's lying on anything. Nothing stops you walking in: you paddle.
- Two brown and grey boxes stay as they were, in Yeronga Memorial Park (-285, -1582) and by the pool's plant (-372, -1545): it isn't clear what they are.
- **The echidna's round** by Mayne Estate went through where the notice board is, so it's moved 7 m west.
- Tests: `tools/test-inverloch-moorooka-playgrounds.mjs` has the pools' sizes, that their water's level, over the ground and under the concrete, and the twelve boxes. `fights` finds nothing that flickers. 25,500 triangles in all, up from 19,700.

## Inverloch: 4 Williams Street, its fence, and the shops in front of it (27 December 2026)

Rod sent six photos: "Fence - Complete the font (front) property fence. Building - The building is wrong. Use the attached photos to correct the building & complete the fence." The town had a small cottage on its own with a short piece of fence. The house is really built on to
the back of the shops at 2, so the two are one place now: `inverloch-four-williams.mjs` (`four` in Rod's list).

- **Where it is.** Four of the photos were lined up with each other and with the state's aerial photo, and a fifth, one of his of 14 December from across the road, gave the shops' front. The town stands 2.3 m further west than the aerial along here (the shops were moved back from
  the road on 15 December), so all of it's moved with them. `at(a, b)` is the house's own measure: a metres east along it from the shops' wall, b metres out onto the lawn.
- **Its heights** are over 12.7 m (the house) and 12.45 m (the shops). The land climbs a metre along the house in the town and 30 cm in real life, so its west end has more wall under it.
- **The fence**: a low blue wall along Williams Street with spiked steel on it, its posts where they are in the photo, round the corner and all along the front (`STEEL`), then palings up the side (`PALING`).
- **The shops**: 22.4 m of front from the house up to The Local. The page's older drawings, `invWilliamsRow` for the whole row and `invWilliams4` for the cottage, are only for when this hasn't loaded (`own`), but for the wave on The Local's side wall: see below.
  Sunni Rae's old shopfront was still in the middle of the row, with a verandah of its own under the awning, so it's in `OWN` with the others.
- **The corner** (`invCentreFootpaths`): the footpath was lawn from the end of the shops. It runs on to the kerb now, past the power pole to a ramp with two pale panels, then along The Esplanade 1.2 m off the fence to The Inlet's. The town's own kerb stops wherever somebody has paved
  up to it, so that kerb is this one's as far as the paving goes.
- **Next door**: the long cream house with the green roof behind the lawn stands where the model had a plain block (`gone`).
- **Who walks there:** the lines along the shops ran through the new posts, so they're down the middle of the footpath, and a new one (the last) goes round the corner and along the fence to The Inlet.

**The wall over the awning** (Ash, the same day, with a picture: "The top of this appears bugged?"). It had a flat tan block on it with four brown lines, 20 cm too low. The real one is where the last shop's CLOTHING / HOMEWARES sign was: pale cream, about as light as the wall,
with the two rows it was fixed along and fine rust run down from them.

- **How it was measured:** Rod's photo from across the road (14 December, 10:49), with the camera worked out from the upright and level edges in it. The front's drawn 22.4 m long to stop where The Local starts, about nine tenths of what it is, so heights read off the photo go up by 1.12 to match.
- **`BARE`** is the patch and **`TOP`** the roofline: two steps up, then a low gable the same both sides. (It was lopsided: the north end was 35 cm low.)
- **It's a picture** (`bare`), because lines that fine can't be flat pieces. Its dashes are where they are in the photo, and `wob` scatters the rust, not the kit's dice, or every plant drawn after it would move. The signs' second picture is all but full (2,432 rows is the most it can have), so the patch's 59 pixels a metre and the pink board's 42 are what fits.
- **The return wall** behind the first step is level with the front now. It stood 25 cm higher, so a pale sliver of it showed over the shops from the street.
- **The pink board** is one colour all along: the plain part either side of OPEN 7 DAYS A WEEK is the edge of the same picture, drawn out.

**The Local, on the corner** (Ash, the same day, asked "Want me to fix its height and white front next?": "Yes"). It stopped 75 cm short of the shops beside it, its top ran up the hill with the street, and its white walls came out grey-green: what the page draws itself has no allowance for
shade, and this front's in it nearly all day. It's in this module now, in the kit's paint.

- **How it was measured:** three of Rod's photos of 14 December at once (from across the road, from the corner and from the south-west), good to about 5 cm. In real life it's 5.4 m high at the corner, 7.4 m wide, and 13 cm further out than the shops' wall. The white front stops 3 m up and flat sheets go on from there.
- **What's different here:** its top's level, 18.45 m up, 18 cm under the end of the shops' as in the photos. But the town's street climbs 40 cm along its front, so it's 5.25 m high by the shops and 4.85 m at the corner. The shops are drawn a bit short, so it's 8.5 m wide. The door and the windows are the height they really
  are: what's over them is squeezed, and what's between them stretched. (`LOC` is what its heights are over, `HIGH` its top, `MID` where the sheets start.)
- **The front**, from the corner: a window, the door, the big window with the bench along it, timber boards on end, then a black strip down the join with the shops. Its name's on the sheets in plain letters, not their own, and the takeaway cup sign sticks out from the corner.
- **Behind the glass** (`cafe`, `nook` and `hall`) is a simple drawing of our own (Ash, 15 December 2026: "Shop windows for the local, and inver conv, follow normal pattern"). The bench, the stools, the curtain, the pots and the mustard wall inside the door are in the photos. The counter, the menu and the lamps are made up.
- **The wave** is still `invWilliamsRow`'s, on this wall and as high up it as `WAVE` says. It fills the wall, as the real one does, and it's lit up about three times to match the white round it.
- **The end of the shops' awning** facing The Local is white, as it is in the photo.

**The takeaway window** (Ash, that evening, asked "Want me to add the takeaway window next?": "Yes"). It's in the wave wall, `HATCH`, measured off the photo from the corner with the camera the front was worked out with: 1.05 m wide and a metre high, two metres back from the street, with its sill about 80 cm
off the footpath. A white sliding window with a ledge, the timber shutters folded back each side of it, a little black iron roof on two brackets, and the blackboard by the corner. What's on the blackboard isn't theirs: a cup and a few lines. It all stands in front of the wave, which is one flat picture.
Tap it and The Local's card comes up: the window's a second front of its own in `inverloch-shops.mjs`, and the wave's artist (`artworks.mjs`) has the rest of the wall.

**Left out of The Local:** the two white marker posts by the corner, the mat under the takeaway window, the sandwich board, and the Christmas pictures on the glass.

**Guesses.** The back of it all, the shops' roofs, and what's in the windows. The kerb on the corner bulges out further than it does in real life, and the cars along The Esplanade are nose to tail where the aerial has them on an angle.
**Left out:** what one window sells, phone numbers, the small notices, and the mould on the boards.

## Inverloch: the gravel car park near 18A Ramsey Boulevard, and the bush round it (27 December 2026)

Rod sent 15 photos: "near 18A Ramsey Blv. Car park, walking paths & park land. Use to update model in this location." This was "The Glade's car park" (23 December, above): sealed, with kerbs and white lines, on a bare lawn. The real one is gravel, with people parked on the grass
each side of it and bush all round. It's `inverloch-ramsey-foreshore.mjs` (`foreshore` in Rod's list).

- **Where it is.** The gravel, the bush's edges and the big trees are off the state's aerial photo, to about a metre. Rod stood in two spots. His phone's compass was up to 20 degrees out, so each photo was turned until the power pole, the old trunk, the fitness stop and the information
  shelter were where the aerial has them. The posts, logs and cars were then measured off the photos.
- **The gravel** (`GRAVEL`) comes in off the road and splits: down past the old cypress to the fitness stop, and through the trees to Rainbow Park. The dirt and the worn grass on it are cut-out flecks (`daub`), 5 to 11 cm over the ground: laid as ground they'd cut each other into thousands of pieces.
- **The cars** are still `tools/inverloch/lots.py`'s: six rows with nothing laid under them and no lines, about where people were parked. It keeps everybody else's cars where they were (`spare`).
- **The bush** (`BUSH`) is four pieces made with `inverloch-scrub.mjs`: `road` between the street and the grass track to Rainbow Park, `track` on its other side, `belt` between the gravel and the shared path, and `sea` from the path to the sand, joined to the information shelter's. Behind its faces
  `sea` is only big round crowns, a quarter of what bushes would cost. `clearings` takes the model's own trees out by convex rings, so some of them go a little past the bush.
- **The power pole** by the way in is where it really is, with its lamp. The town had made one up 17 m along, in the middle of the cars.
- **The koala** you can count on was in a gum that's inside the bush now, so it's moved to one over the shared path towards The Glade.
- About 19,000 triangles, 14,000 on a phone. If you move anything in the bush, two leaves may end up in the same spot: the test says so, and the next `seed` or the one after fixes it.

**Guesses.** Which tree is which inside the bush, everything between the path and the sand (that's the aerial alone), and how high the tall ones are. The town's path is 2 to 3 m nearer the sea than the real one along here, and its street 3 m nearer the houses, so there's a bit more grass on both sides.
**Left out:** the folding sign by the pole, and everybody in the photos.

## Inverloch: Rainbow Park's barbecue shed, its garden and the coloured fence (27 December 2026)

Rod, with 43 photos: "Ramsey Blv, Rainbow Park, BBQ Shed to improve model". The town had a shelter there since the day before, from the few pictures of 14 December that had it in the distance: two small windows on the street, and no way in.
It's `inverloch-bbq-shed.mjs` now, on Rod's list, and nothing of the old one is left in `inverloch-rainbow-park.mjs`.

- **How it was measured.** 24 of the photos were solved together: where each was taken from, which way it faced, and the shed's own shape, with every point that shows up in two or more of them. The shed comes out 10.02 by 4.04 m, 2.5 m to the eaves, with its roof at 45
  degrees and 4.77 m to the ridge, each good to about 5 cm. Its garden and paths are good to about 30 cm. Everything's written in the shed's own measure (`at(u, v)`: metres along it and out of its open side), and the state's aerial says where that sits.
- **The shed**: one gated doorway and one long window on the street, no wall at all on the park's side, two bent steel frames, one long steel barbecue with two hotplates, three tables, a bench along the wall, terracotta tiles with cream diamonds let into them, a
  little roof over the way in and a pergola of green pipe each side of it, with a rail that has a ring in each cross. In Rod's photos the tall leaf of the gate is shut. Here it's folded back on the wall inside, or nobody could walk in off the street.
- **The street side**: the footpath runs 3 m further out than the map has it, so the map's was taken up (`clearings` with `roads: true`) and laid again, with the way in, the path round the shed's far end and the short cut to the crossing. The Wyeth-McNamara Park sign, timber
  bollards, two hoops for bikes, the red brick edge, and the coloured fence down to the south, 19 panels of 2 m in the order the photos have them.
- **The trees** (`open`) are ones you can see through: stems that fork, bent arms, and a bunch of leaves on each end. There's no dark lump in the middle, so they're fine to walk under. The big banksia by the corner, a smooth one by the path, the little ones in flower along the
  wall, two bottlebrushes, five taller ones in the garden, and the two old gums out the front (`GUMS`).
- **The playground moved.** Rod photographed it from beside the shed as well (`rainbow/10`, `11` and `13` to `15`). The gums, the net, the swings, the tower and the bark's corner, each seen from two spots, all come out 0.4 m east and 3.4 m north of where they stood, and the aerial agrees. So the whole lot went:
  bark, play things, seats, bins, tables and cypresses. The seat by the road went 4.4 m.
- **Who walks there**: `tools/walkers/own_paths.py` takes three of the map's lines out of `inverloch-walks.json` and puts in six along the paths laid here. Run it after `inverloch_walks.py`, which only knows the map's.
- **All the places draw on one run of random numbers** (`rnd` in `inverloch-kit.mjs`), so taking the old shelter out moved the trees in every place after Rainbow Park a little, and two bunches of leaves a kilometre away landed in one spot. The last line of `inverloch-rainbow-park.mjs`
  draws 502 more, which leaves nothing sharing a spot anywhere. The shed's own plants have a run of their own (`SEED`).
- The whole list is 589,000 triangles, 3,000 of them from this, and its test's limit is 610,000 now. The shed, its garden and the fence are 8,800, 7,600 on a phone. The second signs' picture is full to its limit again (2,432 rows): the next place with signs has to
  shrink some, or put it up another 128.

**Guesses.** Which plants they are and how many, the back of the coloured bins, what's between the shed and the car park, and the inside of the roof by the far end.
**Left out:** the concrete power pole by the footpath, the parking bays along the street (it's grass here between the path and the kerb), and the people and cars in the photos.

## Inverloch: the Men's Shed, its garage and yard, and the gravel car park (27 December 2026)

Rod, with 47 photos: "Inverloch Recreation Reserve, Mens Shed & Toilets". The whole corner between Sandy Mount Avenue, Bolding Place and the footy club rooms was bare lawn with a thin tan track across it. It's `inverloch-mens-shed.mjs` (`mensShed` in Rod's list). The toilets are in
the next section. The ticket booth and the hedge along the avenue come after that.

- **How it was measured.** 16 of the photos were solved together with the shed's own shape: where each was taken from, which way it faced, and how high. The banner on the west gable is really 2.4 by 1.2 m, and holding the solve to that put the shed at 30.9 by 14.76 m, 3.2 m to the eaves and 4.65 m to the
  ridge. Doors and windows are good to about 5 cm, what stands round it to about 30. Everything's written in the shed's own measure (`at(u, v)`: metres west along the front, metres back from it), and the state's aerial says where that sits.
- **Its floor is cut into the hill**, so there's a fifth level site in `tools/ground/inverloch/court_level.py`: the shed's floor, the garage's 46 cm lower, and what the concrete runs down over. Run that tool after any new build of the model. The town's land is a grid of 2 to 3 m squares, so it had to be
  levelled a bit wider than the shed is. What that took away is made up again on top: the lawn behind its wall of sleepers, the garden's end by the driveway, and the garden over the walkway with the grass out to the footpath (`heap` and `patch`, in the town's own grass and garden-bed look). `rise` is how far that stands over the land, for
  what's planted on it.
- **The shed**: green iron with a rib every 19 cm, a roller door, two doors, two long windows with black diamond mesh, the Merv Riley Shed's door under a clear awning, clear sheets in the roof, four whirlybirds and 18 solar panels. The west gable hangs over a covered walkway: benches, tables, a steel cupboard, a drain, and a
  wall of sleepers holding up the garden. You can walk right through it, down three steps from the lawn.
- **Beside it**: the double garage with its lean-to, the concrete with its two disabled bays, a slab with frames of new timber on it. **Behind it**: the dust extractor on its legs with its duct into the wall, stacks of timber, the oval's 26 m light tower, a switchboard in a wire cage and a green garden shed.
- **The gravel** (`PARK`) runs in from the avenue and across to the club rooms', whose west bank is gravel now too (it was a strip of grass between the two). The map's tan tracks under it are taken up (`TRACKS`, with `roads: true`), and the kerb across the south half of the way in (`T.kerbs.leave`).
- **Along the edges**: the tall wire fence round the corner, a new footpath down Sandy Mount Avenue with a seat, and a tea-tree hedge along Bolding Place with a flowering gum at one end and a gap by the yard.
- **The see-through trees** the barbecue shed had are in `inverloch-trees.mjs` now, for both.
- About 9,900 triangles, 6,700 on a phone, and two more draws (the made-up grass and garden bed). The second signs' picture is 2,560 rows now, 128 more: about 1.4 MB on a computer and half a megabyte on a phone. The test's helper (`places-stub.mjs`) takes pieces a place adds by itself.

**Guesses.** The back wall, which the hedge hides in every photo; which plants they are, and how many; and the yard's heights. Bolding Place is about 2 m higher against the shed in the town than in real life (the town's hills are half as high again), so from there you look down on it.
**Left out:** cameras, alarms, locks and keypads; the web address on the banner; the makers' and clubs' names on the bins, the dust extractor and what's stored in the lean-to; the trailer; the pumpkin patch behind the cage; and the power poles.

## Inverloch: the carnival's off until you press its button (27 December 2026)

Ash: "Turn off the carnivals by default and have a btn to turn it on like the market day btn".

- **The button** is on a stand like Market day's, in red and cream, just inside the gate on Reilly Street and on your right (`BUTTON` in `inverloch-carnival.mjs`). Press it and the carnival goes up, press it again and it's packed away, on any day of the
  year. Settings has it too: Time and graphics, under Market day. Go to's Inverloch Family Carnival puts you at the gate with the button in view, on an upright phone as well, and its card says to press it.
- **It stays how Ash leaves it, for everyone,** as Market day does, in a layer of its own on his Worker (`inverloch-carnival`). Anyone else's press changes only their own screen. If he's left it on, it goes up behind the loading screen.
- **The two buttons are the same code now,** in `app.html`: `invStand` (the stand, the sign, the press) and `invKept` (how it stays). Another one needs what it switches, where it goes, its words and its colours. A click on the carnival's from further off
  counts within 40 m, not Market day's 160, as it's on a street people walk along.
- **None of it's made until it's wanted.** What's always there (the fence, the trees, the gravel) is `build`, with Rod's list. The rest is `raise`, which `installCarnival` (`inverloch-carnival-rides.mjs`) puts up with a kit, a picture (2048 x 256) and
  walls of its own, in three steps a frame or more apart: 64, 149 and 40 ms on a slow test machine. Packed away, all of it goes: shapes, pictures and walls. It won't go up on top of you, or under a thumb on a stick.
- **So the town opens with less in it:** 15,000 fewer triangles, none of the rides, and 256 fewer rows on the second signs picture (about 2.8 MB on a computer). That's 2,304 of the 2,560 it's allowed, so the next place with signs has some room. Nobody made up stands on that patch, up or not.
- **The round button over the yellow one** is moved by `transform` alone, and waits off the screen till you're near. Market day's used to be shown, hidden and resized as you walked, which is what the sticks' notes in `CLAUDE.md` say not to do.
- **Two things put right on the way.** The flag The Ripple flies is one of the carnival's pictures, so The Ripple would have gone from the town with the carnival on 27 January: the flag's with the town's own signs now (`art`), and the rest are `pictures`.
  And you walked straight through Market day's stand, as its three posts stood somewhere else: `T.invStatic.post` takes a spot in the town centre's own metres unless it's told not to.
- Tests: `tools/test-inverloch-carnival.mjs` (off to start with, up and down whole, never on top of you, where the stand is), `tools/test-inverloch-buttons.mjs` (the stand, for both) and `tools/test-inverloch-market-day-shared.mjs` (how both stay).

## Inverloch: the Recreation Reserve's toilets, and the hedge along Bolding Place (27 December 2026)

The other half of Rod's "Mens Shed & Toilets": `inverloch-reserve-toilets.mjs` (`reserveToilets` in Rod's list). It was one of the town's packed houses, a grey box with an orange roof, solar panels and a front door, in a clump of the model's trees.

- **How it was measured.** Six photos were solved together with the block's own shape. Its scale comes from the brick: the walls were straightened out in the photos and their courses counted, 27.5 at the west end and 30 at the east (86 mm each), so it's 2.4 to 2.6 m high as the land falls away. The state's aerial has the roof at 11.4 by 4.2 m and
  says where it sits. The photos by themselves make it half a metre shorter, so the walls are 11.1 m here, in between.
- **The block**: red-brown brick, a flat green roof that falls to the back, a wall standing out at each end to hide the way in, a black mesh gate behind each (GENTS at the west, LADIES at the east), the drinking tap in a shallow niche, the services' gate and the bent white downpipe at the back.
- **Round it**: concrete paths from the gravel to both ends and along the front, the reserve's blue-green switchboard on its slab, and the heap of bark behind the garage's slab. The Men's Shed's gravel (`PARK`) runs a couple of metres further south, to where the west path starts.
- **The hedge** along Bolding Place, 55 m of tea-tree and wattle, two old ones standing over it, and three bigger trees at the far end. It's made by `inverloch-hedge.mjs`, a hedge you see from both sides: rows of the scrub's cut-outs down each face with a dark sheet between them. The scrub's own `face` has round lumps
  behind it, and in a hedge 3 m wide they came out the other side. It's about 12 triangles a metre.
- About 3,000 triangles, 2,400 on a phone, and no more draws.

**Guesses.** What's in the hedge, and its lane side; the round sign's words, too small to read; and the back of the switchboard.
**Left out:** what's inside (the gates are shut in the photos), the trailer beside the switchboard, and the power pole.

## Inverloch: the way in to the Recreation Reserve, and its edge up Sandy Mount Avenue and round the corner (27 December 2026)

The last of Rod's "Mens Shed & Toilets": `inverloch-reserve-way-in.mjs` (`reserveWayIn` in Rod's list), from photos 1, 12, 15 to 18, 23, 34 and 43 to 47. There was only grass, a tan track, and an island painted on the road.

- **Where it all goes** is off the state's aerial photo, to about 30 cm. Heights are off the photos: the ticket booth against its own 60 cm sign, the bank of bark against the 1.8 m fence. The big gum was placed from four photos at once.
- **The way in:** the booth on its strip of concrete, with a dark doorway to the north, keep left signs, yellow posts, black wire both sides that drops from 1.8 m to 90 cm, concrete across the footpath and old asphalt.
- **The edge:** 210 m of footpath from the drive round to the bus shelter, the fence inside it, and a bed with 28 white-flowered trees. The bank in it (`BANK`) is up to 1.45 m high coming to the corner. It's made with the kit's own `K.bank`, whose corners can each have a height
  as a third number, so it's part of the piece all the dark bark is in. `land` is what you stand on, bank and all, and the plants stand on it.
- **The corner:** the island with stop and keep left on one post, the raised crossing with its white teeth, the green bike lane, the give way sign with its yellow plate, and the club's sign on the fence. The town's two lanes meet Bayview Avenue further north than in life, so the island is 2.7 m further north, in
  the middle of them. Down the avenue there's the refuge in two halves, by the drive.
- **Paint on a street.** The white lines are `strokes()`, and `tools/inverloch/road-lines.mjs` puts them in with the rest of the town's: **run it after changing one**, and raise the `?v=` of `inverloch-lines.mjs` and `inverloch-streets.mjs`. The colours are `K.mark`, lifted by how far the street is over the land there
  (24 to 32 cm: `m.roadSurfaceAt`), in pieces up to 3 m long. `roadOverlay` lays a shape at two heights, which doesn't show on a line but does on a band 2 m wide.
- **The oval's light towers** are where they really stand. The model puts four round the oval by a rule, and one was in the middle of the car park. It asks `globalThis.anTower(x, z)` for each now: a change to the built model by hand (`anTower1`, `?v=62`), so put it back after a rebuild. `TOWERS` has the four.
- **The gravel road** round the west and north of the oval takes the place of the tan track, which the town's walkers still follow. The test checks they're on it.
- **Put right on the way:** the Men's Shed's clearing for that track had started out on the avenue and taken a square of its asphalt with it. A ring with `roads: true` takes out any road in it, so stop it at the kerb. `tools/test-inverloch-rods-list.mjs` checks every place's now.
- About 11,200 triangles, 10,500 on a phone, and no more draws. The list is at 597,800 (481,400 on a phone) of its 610,000.

**Guesses.** Which plants, and how many; the booth's inside; how high the bank is where the photos don't look.
**Left out:** the club's eagle and its prices, the numbers sprayed on the road, and the fence round the oval.

## Inverloch: the townhouses on the corner of Reilly Street and Bayview Avenue (27 December 2026)

Rod, with 14 photos: "30 Reilly St apartment block". The corner had a red-roofed house the town made up and two flats made up behind the BP, with lawn out to both kerbs. It's `inverloch-townhouses.mjs` (`townhouses` in Rod's list) now.

- **How it was measured.** Nine photos were solved together with the state's aerial. The aerial is older than the row (it's an empty block in it), so the row's plan comes from the photos alone, and what ties the two together is what both have: the pit in the grass, the green power pole, the footpaths
  and the kerbs. The walls, windows and balconies are good to about 20 cm, the fences and gardens to about 30. Everything's in the row's own measure: `P(u, o)`, metres west along the front from its east end, and metres out from it towards Bayview Avenue.
- **The row**: six townhouses that step down the hill. Each balcony is a frame of render with a glass rail, a dark wall and doors at the back of it, and a gas heater on its side wall. The one at the BP's end is dark grey with its front door at the back of a little porch, the four in the middle are white, and
  the corner one is grey, with its frame carried round into Reilly Street, brown boards behind it, then a deep white window box and pale boards. The ground floors are pale brick (`BRICK`), with some bricks left standing out. Round the back are the garages, under upper floors that hang out over them.
- **The fences**: black steel slats 16 mm wide and 65 mm deep, each one drawn (`slats`), so you see through them from in front and they're solid from along the footpath, as in the photos. A phone has half as many, twice as far apart. The gates on Bayview Avenue and Reilly Street are shut. The
  driveway's is open, and you can walk up it past the garages.
- **The land was built up for the row**, by 60 cm at the garages, and the town has it as it was. So the driveway stands at its real height (`HILL`, `yardAt`), on a sleeper wall along the back fence.
- **Both streets.** The strip of footpath up Reilly Street's kerb is taken out as far as the next house (the second of `clearings`, with `roads: true`). In its place: two footpaths with grass between them and the kerb, the crossing to the scout hall, the driveway's apron, and the drain and pit covers.
  They stand 33 cm over the land, as the streets do (`LIFT`). The kerb, with its corner rounded, is in `invCentreFootpaths` in `app.html`, and `T.kerbs.leave` keeps the town's own off the corner. People walk there now too: `tools/walkers/own_paths.py` has the townhouses beside Rainbow Park.
- **What grows there**: clipped silver-green shrubs and tussocks along the footpaths, three gums on the grass (the old one near the corner has five trunks), soft young she-oaks behind the fence. All cut-outs from the scrub's, so nothing new for the pictures but the two boards, the raised bricks' shadows and a wreath.
- **The lane beside the BP** is gravel, between the BP's wall and a paling fence that was 3 m too far over. `inverloch-bp.mjs` lost its two flats and that fence.
- 13,600 triangles, 10,200 on a phone, no more draws, and it's all built behind the loading screen. No listener, timer or fetch. The whole list is 612,000, so its limit in the test went from 610,000 to 625,000.

**Guesses.** Bayview Avenue is 2 m wider in the town than it is on this side, so the grass between its kerb and the footpath is 1.3 m wide, not 3.3, and the fence is 40 cm closer to the row. The back walls past the white box, the garages of the three far ones and the roof aren't in the photos.
**Left out:** the unit numbers, the agents' names, faces and phone numbers on the two FOR SALE boards, the cameras, the cars, and the furniture on the balconies.

## Inverloch: a police car to drive (27 December 2026)

Ash: "Add a cop car I can drive at police station". It's on the concrete out the front of the station in Bayview Avenue, in front of the gate, nose down the driveway: get in and drive straight out.

- **`service-vehicles.mjs`** draws it and says how it goes. It's the town's own wagon, white, with three rows of blue and white checks along it, POLICE on its doors, bonnet and back, a light bar and a whip aerial. **All made up:** Rod's photos of the station have no car in them.
  It has no badge, number, number plate or maker's name, as the station's own sign hasn't.
- **Code 1 and Lights** are the SES truck's (`sesSet`), so the rule's the same: never a siren without lights. Its bar flashes red then blue, and hold Tab for wah wah. It's half as quick again as a car, as the SES truck is. Traffic doesn't pull over for it, or for any of them.
- **`paint`** lays a flat patch onto whatever's under it, 12 mm off, cut where a panel ends and bent where it bends. Use it for the markings on the next one.
- **To the rest of the app it's a car** with `unit` set to its kind in that file, and `unitIs` and `unitEach` in `app.html` get what a kind's like to the lists that go by what somebody's in: traffic, the people you talk to, riding along, the possum's grip, invites. So another kind goes in
  `KINDS`, with its shapes in `MAKE`, and needs a line with `unit` in `TOWN_RIDES`. A town with none doesn't load the file.
- **Other players** see it as `police`, or `police~l` with its lights on, and can ride along. Someone whose copy of the app is older sees them on foot.
- **What it costs:** 4 draws and about 1,500 triangles, two of the draws only while it's lit. The file's 10 KB. **The sticks:** no new listener, timer or fetch, and its shapes are made behind the loading screen, once: another player getting into one makes nothing new.
  **Not tried on Ash's iPhone yet.** If a stick drops only while driving it, take its line out of `TOWN_RIDES.inv.cars`: then none of it runs.
- `tools/test-inverloch-police-car.mjs` checks it says POLICE the right way round from each side, its markings are laid just off its paint, nothing on it's in the same place as anything else, its lamps take turns, and it's clear of the gate.

## Inverloch: the scout hall's corner, and the reserve's side of Reilly Street (27 December 2026)

Rod, with 11 photos: "Reilly Street near scout hall". The town had a footpath 4 m wide all down that side with the power line on it, a broken line up the middle of the street, and bare lawn on the corner. It's `inverloch-reilly-verge.mjs` (`reillyVerge` in Rod's list) now.

- **Where it all goes** is off the state's aerial photo, to about 30 cm. The two photos from the corner across the street were lined up with it, to about 3 px in 2,000, and gave the signs, the gate and the fence's height. The others were lined up by the kerb and the trees, so the bushes beside the hall are
  good to about a metre. `R(s, e)` is the street's own measure: metres south down it from Bayview Avenue, and metres east of its middle.
- **The island**: 11 m and 5 m long with a flat bit between them to walk across on, 15 cm high with its edges sloping in, keep left at both ends. It keeps within 1.5 m of the street's middle. The town's own traffic doesn't use this street, and a car that drives itself keeps 2.7 m left of the middle, so neither
  runs over it. Streets are drawn a touch nearer than they are, so from high up they cover anything standing on them that's this low: there are `K.mark`s the same shape inside the island, which show instead.
- **The white lines** (`strokes`) go down both sides of it to a point, with the stop line and the short dashes. `tools/inverloch/road-lines.mjs` puts them in with the rest of the town's, so **run it after changing one**. `noDash` keeps the model's own broken line off.
- **The corner** is rounded (11.5 m, off the aerial). Its kerb and the asphalt that fills it in are in `invCentreFootpaths` in `app.html`, which goes on down to the netball club's drive, and `T.kerbs.leave` keeps the town's own kerb off.
- **The grass** slopes down off the kerb, since the town's land is 25 to 30 cm lower than its streets. On it there's the footpath from the bus shelter across the corner to the crossing, the seven big old trees, and the signs. The model's rings (`clearings`) **have to be convex**: one with a dent in it takes out nothing at all,
  and nothing tells you. The test checks.
- **The power poles** are across the street, on the townhouses' side, from the green one on down. The old ones went with the footpath they stood on.
- **The scout hall's yard** (`inverloch-scouts.mjs`): the gravel drive starts at the double gate (it ran straight out to the avenue through the fence), the chip heap's the size it is, and there are big bushes behind the wire. The older hall's south end is off photo 11: three small windows up high with a hood over each, and the black
  tank on its slab with the gutter's pipe running round the corner to it. It had two windows at eye level.
- **The carnival** (`inverloch-carnival.mjs`) has its two yellow FREE ENTRY boards, the OPEN FROM one and its flagpole by the fence, when it's up.
- People walk along the new footpath and across the corner, and not where the old one was (`tools/walkers/own_paths.py`).
- 6,650 triangles, 4,800 on a phone, and no more draws. No listener, timer or fetch, and it's all built behind the loading screen.

**Guesses.** Which plants, and how many; what the signs that face away from the photos say (the yellow one and the two small ones by the kerb); where the last two power poles stand.
**Left out:** the carnival's trucks and trailers, number plates, and what's on the blue plate under the street's name.

## Inverloch: Pensioners Point, from Rod's photos (27 December 2026)

`inverloch-pensioners.mjs` (`pensioners` on Rod's list), from the 23 photos in his "Ramsey Blv, Venus St, Pensioners Point". It takes the place of what `inverloch-point.mjs` had of it.

- **Where it all is.** Rod stood in four spots and turned round in each. Which way each thing is in each photo, the bins and the first table's slab on the state's aerial photo, and which way Venus Street runs, were solved together. His phone's
  compass was out by up to 35 degrees, so it was only a hint. Things seen from two or more spots are good to about a metre. The town's own path is where the real one is, to half a metre, so nothing had to be shifted to suit it, but for three
  things: the green sign is 3 m further west (it hid Linda's van from the link people are sent), the board is about a metre north of where the photos put it, and the low sloping one by it a metre, to keep them off the brown track the town's
  walkers and Linda go down.
- **The cypresses.** `shelf` is a flat dark lump with sprays (`cyp`) standing out round its rim. The old one is twelve of those on ten limbs, high enough to walk under, and its lowest limb runs along the ground to a young one grown up from its
  end. The bare one beside it has The Thompson reserve's dead branches at the top. The thick one up the path is four rings of shelves, lowest on its beach side.
- **The sand** is laid only where the town's own ground was grass: from the path to a line 5 to 10 m out, past which the town's picture is sand already. It's a plain colour (`BEACH`) with faint blotches on it (`mottle`),
  picked to come out the same as the town's beach beside it, and both run a little way across the line, so you don't see one. (The kit's own "sand" is greyer and showed as a patch.) Footprints (`prints`), closer together by
  the tables, and the ragged edge of the grass (the foreshore's `worn`) are cut-outs painted flat, and no two in the same layer overlap. The town's path and lane are 13 cm up with no sides to them, so the sand, the lawn and the
  concrete by the kerb run in under them: stopped at the edge, they left a thin line of the town's green lawn along it.
- **The bays** are asphalt level with the lane, which lies 15 cm over the land, with `K.floor` so that you, Linda and her van stand on it. The kerb by the path has a gap where Linda crosses.
- **The scrub** is `G.face` at its low height along both sides, so without the bare-branched tops, with domes shoulder to shoulder behind.
- **The map's seat.** `hillside-public.mjs` had one here off OpenStreetMap, 8 m from the only one in the photos. It's left out when this has loaded (`globalThis.anOwnSeat`).
- About 8,600 triangles, 7,200 on a phone, and no more draws. The list is at 620,900 (499,100 on a phone) of its 625,000: the next place of any size needs that raised, or something made lighter.

**Guesses.** How high the trees are (they go out of the top of the photos), what's in the scrub and its beach side, and the back of the board.
**Left out:** the people, the dogs and the parked cars, what's on the bins' labels, what's written small on the signs, the footpath's loop round the grass by the first table, and the garden trees across the road.
