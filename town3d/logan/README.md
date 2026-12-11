# Logan 3D model

The whole-city map behind **Virtually explore Logan** (in The Logan Wire, for anyone whose news area is Logan, and from the link `…/logan/#explore`)
and **Admin > 3D scenes > Logan 3D model**. It is separate from the weather's own Logan scene (the river, the koala,
the motorway bridge), which is built inside `app.html`.

It covers the City of Logan and its surrounds, 53 km by 45: LiDAR terrain at true scale, every street, about
174,000 surveyed buildings, bushland, the railway and suburb boundaries. Close up, anywhere in the city, the
streets turn from a map's coloured lines into asphalt with kerbs and lane lines, the buildings show windows
(some lit at night), and the bush trees stand on trunks. The 500 m around the council's administration centre on
Wembley Road is in detail:

- **The ground:** nothing on it is a picture, so nothing blurs close up. Every lawn, street, kerb, footpath and
  car park is a shape with a sharp edge, filled with its material: grass, asphalt, concrete, the exposed
  aggregate of the council's own paths. The grain (blades, pebbles, grit, mowing stripes) is worked out for
  each pixel. The colours are indicative; only the council's entrance path was matched to a photograph.
- **Checked against an aerial view:** the paths and car parks nearest the council (the long straight path, the
  path curving across the lawn to the entry, the path along the west wing, where the front and west car parks sit)
  were lined up with an aerial view and corrected, good to about 5 m. The surveyed streets agreed with it.
- **The terrain, across the whole city:** close up, the ground picture's pixel edges are roughened and texture is
  added (patches of lawn and dry grass, clumps, blades, grit), so it no longer looks pixelated. Generated, not surveyed.
- **Trees across the whole city:** each crown is three lumpy masses on a trunk, different on every tree, and about
  one in thirty is in flower. **Windows** have frames, glazing bars, sills, some sky in the glass and, on some, a
  blind. Generated, not surveyed.
- **Footpaths across the whole city:** close up, connector and local streets have a concrete footpath beside them.
  Generated: which streets really have one is not surveyed.
- **Street and garden trees across the whole city:** among the houses, clear of every surveyed building and
  street. Generated: the vegetation survey only maps stands of bush.
- **Fronts and driveways across the whole city:** each house's front door and garage face its nearest street, and
  a concrete driveway runs from the garage to that street. Generated: which way a house really faces is not surveyed.
- **Street lights and parked cars across the whole city:** lights along the sealed streets, lit at night, and a car
  at the kerb of local streets here and there, made around you as you move. Footpaths also run beside main roads.
  Generated, not surveyed.
- **Houses across the whole city:** each keeps its surveyed size and heights; close up it also has overhanging
  eaves, a hipped or gabled roof in tiles or ribbed sheet metal, window frames, a front door, a garage door and,
  on about four in ten, solar panels. Those additions are generated, not surveyed.
- **Roofs from the aerial photo, and walls for the suburb** (9 December 2026, `logan-model.js?v=54`; Ash: "Redo the Logan
  houses, I want realistic houses for the area. Low res sat based. But try to make house placement accurate"):
  - *Roof colours read from Queensland's latest aerial photo*, at about 0.5 m a pixel, for 170,132 of the 170,409 houses
    and sheds and 2,932 of the 2,934 big buildings: the colour of each roof's lit side, clear of trees, shadow and panels.
    Red and brown roofs are drawn as tiles. The rest of a house is still generated.
  - *Solar panels where the photo shows them*, on light roofs (where panels stand out): seen on 18,150 of the 117,817 it
    could tell, and none drawn on the rest of those. On darker roofs, where a shaded face or a tree's shadow looks the
    same as panels, the model still puts them on about four houses in ten.
  - *Walls for the suburb:* brick (red-brown, orange, cream, dark brown), white weatherboard, pale yellow fibro and pale
    paint in the older suburbs; white, grey, charcoal and sand render, and some light brick, in the newer. Close up, brick
    shows its courses and weatherboard its boards. Generated: no wall is surveyed.
  - *Placement checked:* each kilometre's boxes against the photo's edges: 95% sit within about a metre (a pixel), so
    they stay where they are. The LiDAR in Free view had been up to 55 m out at the north and south of its square, which
    is fixed (`eo/eo.mjs` v4).
  - *No grey base* (`v=55`; Ash: "I don't like that the houses have this random grey thing at the base to raise them"). On a
    slope, the wall itself carries on down from the floor to the ground (the same brick, boards or render, a shade darker),
    and the floor sits 5 cm above the highest ground under the house, not 15. Nothing is buried, as before.
  - *Floors back at the ground* (10 December 2026, `v=56`; Ash: "I still don't like this, perhaps best is just revert and
    leave houses in the dirt for now"). A house's floor is at the ground under its middle again, as before 9 December:
    on a slope its uphill side is in the ground. No raised base, no garage let into the slope, no front steps; on the
    downhill side the wall carries on down to the ground.
  - Adds 341 KB to `buildings.bin`. To read the roofs again from a newer photo: `tools/logan/roofs/` ([notes](../../tools/logan/README.md)).
- **The railway, and cars, lights and trees off the roads** (10 December 2026, `logan-model.js?v=57`; Ash: "In Logan
  the train Line looks like a road, Cars are inside of roads, Trees are on roads, Light posts are on roads"):
  - *The railway is a track.* It was two dark ribbons with pale edges, the same as a street with its kerbs. Close up it
    is now a bed of ballast with concrete sleepers and two rails, and a mast for the overhead line stands beside each
    track every 55 m (4,243 across the city; generated, the precinct's are placed). From far off it is dark and pale by
    turns, the map's sign for a railway. In the precinct, which has its own bed and rails, the sleepers are added.
  - *Cars stand on the street.* The streets were drawn 0.45 m above the ground and the cars stood 0.25 m above it, so
    every car was 0.2 m into the asphalt. The streets are now 0.22 m up (kerbs 0.18, footpaths and driveways 0.2), a
    parked car stands on its street and tips with it, and the traffic runs 0.2 m higher outside the precinct
    (`roadUp` in `app.html`). Each stretch of a street is also lifted clear of the ground under its edges, so the
    ground shows through at about as few places as before (13 streets of 26,852, from 6).
  - *Street lights stand clear of every street.* A light stood 1.3 m off the left of its street whatever was there:
    3,185 of the city's 54,139 were in another street's lanes (the far side of a divided road, the mouth of a side
    street) and 7 on the railway. Now a light goes on the right where the left isn't clear, or is left out: none is in
    a street. A parked car is left out where it would be in another street (20 were). Streets that run straight through
    a 250 m square now get their lights and cars there too, so there are about 5,300 more lights and 4,500 more cars.
  - *Trees off the paths and the tracks.* Trees kept clear of streets but not of paths (the 2 m wide ones) or the
    railway: about 400 stood on a path and 1,700 on the tracks. Both are in the trees' mask now.
  - *In the precinct* (`map.json`): 20 trees stood on asphalt, mostly in the lanes of the east car park and along the
    edge of the west one (6 moved onto the grass beside them, 14 taken out); 11 street lights stood in the road, most on
    Wembley Road where its median isn't drawn (10 moved to the roadside, 1 taken out); 4 power poles moved off the
    asphalt. The lights on poles in the car parks stay: they stand on the lines between the bays.
  - On foot you are still at the ground's own height on a street outside the precinct, so your feet are 0.2 m into the
    asphalt there (it was 0.45 m). Stations outside the precinct still have no platforms.
  - How: `tools/logan/streets.py`, `trees.py` and `offroad.py` ([notes](../../tools/logan/README.md)).
- **Houses on slopes and trees off roads** (9 December 2026, `logan-model.js?v=52`; Ash: "a lot of houses are in the dirt
  atm. With their windows half shown. Looks silly" and "Remove trees that are on roads unless it's right in the middle of
  a road where a tree should be"). Each house's floor was at the highest ground under it, with a base down the
  slope (the wall itself from `v=55`), the garage let into it where the ground falls to the street and steps up to the front door: about two houses in
  three had their uphill wall buried by more than 0.3 m. Taken back out in `v=56` (see above): the houses are in the dirt again. Bush trees now keep off the roads and out of the houses as the
  street trees did, while a median or roundabout island wide enough keeps its trees. The council precinct and Browns
  Plains' detailed block are drawn on their own and are unchanged. Generated, not surveyed.
- **Buildings from the air** (2 December 2026, `logan-model.js?v=48`; Ash: "Keep the app small but make the buildings
  at least from high level look realistic"). No new data and nothing more to download but about 6 KB of script:
  - *L-shaped houses.* A building's box is the smallest rectangle round its surveyed outline, which most houses do not
    fill. So most houses from 110 m² up (about 55% of all the city's buildings) are drawn as a main body along the back
    and a wing across one end, each under its own hipped roof, the two meeting in a valley. The wing faces the street
    with the garage in it, and the front door is in the corner beside it. Which houses, and how deep the corner is,
    are generated.
  - *Roof colours by suburb.* Older suburbs (Woodridge, Kingston, Slacks Creek) get more terracotta and brown tiles and
    more bare, cream and green iron; newer estates (Yarrabilba, Flagstone, Park Ridge) are mostly grey, charcoal and
    off-white. The age of each suburb is a rough guess from when it was mostly built, not from any data set (`lgEras` in
    `tools/logan/buildings-section.js`), with pockets of older and newer streets. (Since `v=54` the roof's colour comes from the aerial photo where it could be read; this is what's drawn where it couldn't.)
  - *Solar panels seen from any height* (they used to fade out 330 m off), on the side of the roof that faces north
    where one does, clear of the hips and the wing.
  - *Sheds and shops* (boxes of 650 m² and up): most have a low gable, in bare metal, off-white, light grey and pale
    blue, green and cream, about a third with clear sheets let into the roof. Garden sheds, garages and carports
    (under 60 m²) mostly take the same colours.
  - *The big buildings* (the 2,934 kept as outlines: shopping centres, factories, schools, blocks of units) had a flat
    lid in one of four pale colours. Their roofs are now a mesh of their own, drawn as what each would be: sheds as
    sheet metal in spans of about 22 m, each lit as if it fell both ways from its ridge, with ridge and gutter lines
    and clear sheets on some; shops and offices (everything from 9,000 m², and about three in ten from 1,100 m²) as a flat
    roof behind a 0.7 m parapet, in sheets a little apart in tone, with air conditioning plant; houses and units
    (under 900 m² with a roof that rises) as a pitched roof in 9 m spans in the suburb's roof colours. The roof itself
    is still flat: the pitch is in the light, not the shape, which reads from above and not from the street.
  - *Clean roofs from far off.* Roofs speckled themselves with their own shadow from a height (the meshes have no
    normals, so three.js gave the shadow lookup no offset). They now say their normal is straight up.
  - To change any of it: edit `tools/logan/buildings-section.js` and run `python3 tools/logan/splice.py`
    ([notes](../../tools/logan/README.md)). ai-forge's `src/features/logan3d/buildings.ts` should get the same change.
- **Bushland from the air** (3 December 2026, `logan-model.js?v=49`; Ash, of the Explore Logan video: "look at the parts of
  the video that are low res in the model, improve them"). The ground is one picture, about 13 m to the pixel, and from the
  air its bush was a smooth dark-green smear between the grass and grit you get close up and the picture's own colours far
  off. Where the picture is that dark green, the ground's shader now draws the tops of trees: crowns about 9 m across, each
  its own green or the grey-green of gums, lit from the north-east, with shade between them, thinning out at the bush's
  edge. It fades in from 70 m to 260 m away (closer than that the tree cover's own trees stand) and out once a crown is
  smaller than a pixel or two. Texture, not survey: no tree in it is a real tree. No new data; the script is about 2 KB
  bigger. The patch is `tools/logan/canopy.py` (`--check` says whether the bundle holds it).
- **Cars:** round wheels under wheel arches, bumpers, number plates, door seams and handles, wing mirrors.
- **Roads:** real street surfaces with sharp-edged lane lines, stop lines, arrows and crossings, footpaths and
  grassed verges, street lights, power poles and wires along the local streets, give-way, street name and bus
  stop signs, bus shelters with a bus at one, cars, utes and vans parked and on the road (those being driven
  have their lights on at night).
- **Car parks:** every bay, wheel stops, arrows in the aisles, accessible bays, planted islands with a tree at
  the ends of the rows, light poles.
- **Trees:** where the vegetation survey and the imagery put them, as gums, broadleaf trees, palms, jacarandas
  in flower and conifers.
- **Houses:** each surveyed house with its roof, windows, doors and fences, on a lawn, with a porch, front path,
  letterbox and wheelie bins, and here and there solar panels, an aerial, a rainwater tank or a clothes line.
- **The council's entrance:** laid out from a photograph taken on its front lawn: the building's name on the
  wall beside the entry, the covered entry on its columns, four flagpoles, and the grove of tall palms in its
  hedged garden bed. The crest and the City of Logan logo beside the name are redrawn from that photograph (the
  artwork itself was not to hand), so they are close, not exact.
- **What moves:** three people walk to and fro on the paths to the entrance and beside the car park, and one car
  drives round the front car park. While you are within about 500 m of the council the map redraws every frame
  for them; further off it rests, as before.
- **From Ash's Street View photographs** (November 2026), placed with an aerial view: by the road south of the
  west roundabout, the steel mesh enclosure with the fire brigade's red booster cabinets and yellow bollards, and
  three bays off the road (one for disabled drivers); planters and bollard lights at the west wing's corner;
  yellow pedestrian crossing signs before the striped crossings; chevron boards on the roundabouts. The shade roof
  once drawn over the south-west car park's bays is gone: it isn't there.
- **Democracy**, Barry Fitzpatrick's sculpture of old ballot boxes on the lawn beside Democracy Way (named after
  it): a ball of many colours, about 3.5 m across, that glows red at night. "Democracy (the ballot box ball)" in
  Jump to. Its spot and size are from the aerial view; how its boxes are laid and coloured is drawn to look right.
- **Joined up** (from the map's own shapes, not imagery): paths that stopped short run on to the nearest crossing,
  footpath, path or car park; crossings that landed on grass have a path to the nearest footpath; car parks no road
  reached have a driveway, with the footpath carried across; thin bare strips between the paths and the car parks or lawns are grassed.
- **The south end of the west wing** (Ash's photographs and map): the white single-storey block where the bays stop,
  with the wing rising behind it; a crossing at the junction with its signs; a clipped hedge along the far side of
  the road; the west car park opening out of the south end of its aisle (an L, its long side the car park).
- **Clean joins where paving meets:** a path stops at a footpath, the forecourt, a kerb or a car park with a straight
  edge rather than lapping over it; crossing stripes are on the road only; footpaths are flush with the kerb. No
  shape of ground is drawn over another, so nothing shows through as the ground fades at a distance or at night.
- **The bays along the west wing:** a row nose-in against its wall off the road south of the west roundabout, the
  road widened on its far side where they take some of it.
- **Where bays meet the road:** the wall bays and the small car park by the booster are one sealed surface with
  the road, rounded where they join, with a kerb only on their outside edge; car park driveways leave square off the
  end of the aisle, then turn to the road, rounded where they meet it.
- The railway and its wiring, and the named schools, parks and streets.

A block of **Browns Plains** is in the same detail: about 100 m from Ammons Street down Sutton and Coyle courts to
the playground in Forestglen Park. **Fly to Browns Plains**, first in Jump to, flies you there.

- **From the survey and the aerial imagery:** every house and shed (size and heights), the property boundaries,
  each roof's colour and whether it has solar panels, where the 133 trees and 68 garden shrubs stand and how big
  they are, the three swimming pools, the streets' widths and turning circles, the painted islands at the mouths
  of the courts, the two crossings on Ammons Street, the playground's softfall and the park's two shelters.
- **Generated:** fences, driveways, footpaths, watered and dry lawns, street lights, power poles and wires, signs,
  bins out on the kerb, parked cars, pool fences, play equipment, and what is in the back yards: trampolines,
  sheds, outdoor settings, barbecues, dogs, cubby houses, a bike, a trailer, someone mowing.
- **What moves:** two cars do the rounds of the courts, someone walks a dog along Ammons Street, and people cross
  the park to the playground.

`scripts/logan/block.py` in `ai-forge` makes it; see `scripts/logan/README.md` there.

Where the buildings, streets and trees are is surveyed. The vehicles, road markings, signs, what kind each tree
is, and everything on and around the houses beyond their outline and height are generated to look right, not
surveyed. Across the rest of the city, each roof's colour, and on light roofs whether it has solar panels, is read from
the aerial photo; elsewhere nothing says a particular house has solar panels.

| File | What it is |
| --- | --- |
| `logan-model.js` | The map as one script (`window.LoganModel`), with its own copy of three.js. The part that draws the city's buildings is kept as `tools/logan/buildings-section.js` |
| `height.png`, `relief.webp` | Terrain heights, and the terrain's shading and water |
| `ground.webp`, `lights.webp`, `cover.png` | Ground colour, the city's lights at night, and where the bushland is |
| `roads.bin`, `buildings.bin` | Streets and surveyed building outlines |
| `map.json` | Suburbs, council divisions, the railway, street names, and the council precinct: its buildings, houses, trees, and the shapes of its ground |
| `services/` | The Services and site check layers: pipes, power lines and pipelines, lots with their zone and overlays, easements and development applications, and the code that draws them ([notes](services/README.md)) |
| `flood.json`, `flood-1974.png`, `flood-2017.png`, `flood-2022.png`, `flood-aep1.png`, `flood-aep2.png`, `flood-aep5.png`, `flood-creek1.png`, `flood-all1.png`, `flood-tide.png` | The floods: what they were, and each one's water levels |

Nothing here is downloaded until someone opens the map (about 9 MB the first time), and nothing in `services/` until
someone presses Services. `build.py` copies `town3d/`,
this folder included, into the site.

## Links that open it directly

- `https://ashley-pettit.github.io/awesome-news/logan/#explore`: The Logan Wire, straight into the map.
- `https://ashley-pettit.github.io/awesome-news/#explore-logan`: the same from Awesome News (or any of the local apps).

Either shows a "Loading Logan 3D model" screen at once, over the whole app, and lifts it only when the map is up, the
view has held still and the buildings and trees around the camera are all in (`model.settled()`), so nothing jumps or
pops in. `#explore` on its own opens the model for your news area; `#explore-inverloch` and `#explore-moorooka` name the others.

## How the app uses it

The same way as the Inverloch and Moorooka models in `town3d/`, and through the same code: `app.html` (search for
`townModelOpen`; the models are listed in `TOWNS`) opens the weather's 3D view on Logan, goes into Explore, and lays the map's canvas (`#bsTown`)
over the weather's. If the map cannot load, Virtually explore Logan carries on in the weather's own Logan scene.

Every frame the app passes the camera Explore is moving to `model.setCamera(...)`, and the time slider to
`model.setMinutes(...)`.

- **Walk** (how it opens, behind the loading screen): you stand by the long path off the north end of the wall
  with the council's name on it, eyes 3 m up, looking along the wall to the covered entry, the flags and the palms
  (Ash's pick).
  The model picks that spot (the council place's `stand` in `spots()`); `onFoot` in `TOWNS` says to open there
  rather than in the air above. Anywhere else, Walk puts you down on the ground you were looking at. The council
  precinct is the place to walk; elsewhere the buildings are plain blocks.
- **Fly**: the sticks fly, and the view itself can be dragged (pinch or scroll to zoom, two fingers or right-drag
  to turn). You can pull back far enough to see the whole city.
- **Jump to…** lists the whole city, the council's administration centre and the map's other places.
- **Fly to Browns Plains** (first in Jump to) flies you up and over to the Browns Plains block (`flyTo` in `TOWNS`):
  in Fly, to the view from above it, the higher and the longer the further it is.
- **Flood** lists the January 1974, March 2017 and February 2022 floods and estimated 1%, 2% and 5% AEP floods,
  each with a line on what it was and how much of Logan it put under water. Choosing one lays its water over the
  map (`model.setFlood(id)`), rising to its peak, and the button then names it ("Flood: 1974"). Nothing pops up
  over the sticks. If the flood did not reach where you are (on foot, where you stand; flying, the ground in view),
  a small card under the top buttons asks "It didn't flood here. Fly to where it did?": Yes flies to the lower
  Logan River, where the floods are widest (switching to Fly if you were on foot); No leaves you where you are.
  The **Water** slider lowers the water from its peak by up to 8 m (`model.setFloodLevel(...)`). On foot, you
  stand on the water's surface.

## Services

**Services** (the pipe icon in the top row, for Ash only for now) lays council's water, sewer and stormwater networks,
the transmission lines and substations, and the petroleum pipeline licences over the map, all from published open
data, and **What's here** lists the nearest pipes' size, material, age and levels. None of it is generated. It is
in `services/`, with its own [notes](services/README.md): where each layer comes from, what is left out and why,
and how to update it. Nothing of it is fetched until the button is pressed.

The same list holds the **site check** (2 December 2026): lot boundaries with each lot's zone and planning overlays,
easements, and the development applications council is assessing. What's here names the lot under you, and the
list carries a full Site report for it that can be copied. The same notes cover it.

## The floods

- 2017: the Queensland Government mapped this flood from the air. Where that outline meets the terrain gives the
  water level along the Logan and Albert rivers.
- 1974 and 2022: the 2017 water surface, raised or lowered by how much higher or lower each flood peaked at each
  river gauge (Bureau of Meteorology records).
- 1%, 2% and 5% AEP (a 1 in 100, 1 in 50 and 1 in 20 chance in any year): estimates, each the mean of two
  independent ones. First, for nine floods since 1947 the rain that fell on each river's catchment is set against
  the peak recorded at its gauges, and that relation is read at the Bureau's design rainfall for each chance.
  Second, each gauge's own recorded peaks are ranked by size and read at that chance.

- Creeks, 1% AEP: creeks rising in a short, heavy storm. The terrain gives each creek and its catchment; the
  Bureau's design rainfall for a storm as long as the catchment takes to drain gives a peak flow; the shape of
  the valley gives the depth. Rough: the model cannot see creek channels, culverts, levees or drains.
- Combined, 1% AEP: the river and creek floods laid together (they would not usually peak in the same hour).
- Storm tide: the sea at 3.0 m above mean sea level, let in through the mouth of the Logan onto joined low
  ground. That is the State's default level where no local study is used (highest tide plus 1.5 m).
- Not modelled: water lying in streets and yards when drains cannot keep up.

**How accurate.** Tested against the Bureau's recorded river heights with each flood held back in turn
(`scripts/logan/check_flood.py` in `ai-forge`), the method's water levels are typically out by 1 to 1.5 m, which
at the 1% AEP is roughly 15 to 20 km² of the city either way. No council flood study, model or map went into
any of it, so that it can be compared with them as an independent estimate.

They are a guide only, not Logan City Council's adopted flood mapping, and the app says so in the Flood list. The
method and its limits are written up in `scripts/logan/README.md` in the `ai-forge` repository.

## Where it comes from

These files are built, not written by hand. The source is the `ai-forge` repository:

- map code: `src/features/logan3d/` (entry point `embed.ts`)
- data pipeline: `scripts/logan/`

To update, run `npm run build:logan-embed` there and copy everything in `dist-embed-logan/` into this folder. The
script here has been patched since it was last built (`?v=39` on): a rebuild loses those patches, so put them back,
the buildings with `python3 tools/logan/splice.py`. If the
script changes, bump the `?v=` on `logan-model.js` in `app.html` and `beta/app.html` (in `TOWNS`) so phones fetch the new one. The
script puts its own version on the data files' addresses (`DATA_VERSION` in `embed.ts`), so new and old never mix.

## Credits

Map and flood data © State of Queensland, CC BY 4.0.
Elevation © Commonwealth of Australia (Geoscience Australia), CC BY 4.0. Rainfall, design rainfall and river
heights © Commonwealth of Australia (Bureau of Meteorology), CC BY 4.0. The Services layers: Logan City Council open
data (water, sewer, stormwater), Geoscience Australia's National Electricity Infrastructure (CC BY 4.0) and the
State of Queensland's petroleum pipeline licences (CC BY 4.0). The site check: Logan City Council's published
property report and easement map layers (no licence stated on them) and its Undecided Development Applications open
data (CC BY 3.0 AU). The app shows these credits in Settings, under About (the map's own credit line is hidden,
as Inverloch's is).

## Satellite, LiDAR and evidence (7 December 2026)

In Services (Ash's only): Sentinel-2 satellite photos, Landsat heat, Sentinel-2 moisture and LiDAR ground change laid over the
ground through the ground's own shader (`tools/logan/overlay.py`, `logan-model.js?v=51`), with dates to slide through; evidence
for any spot you tap; and a LiDAR viewer for Logan Central and Woodridge (`lidar/`). See [`eo/README.md`](eo/README.md).


## The LiDAR page (beta, 11 December 2026)

`lidar/index.html` is the LiDAR on a page of its own, for anywhere in the city. It replaced the LiDAR drawn inside Explore,
which crashed Ash's iPhone ("rendering that much lidar is a memory problem"): with Explore gone while it's open, the phone
holds only the LiDAR.

- **Ground, not points.** One shared grid is bent by each square's height texture in the vertex shader, with the aerial
  photo as its colour. A square costs about 0.3 to 0.5 MB. At phone size the first view is about 35 squares, 8 MB fetched
  and 13 MB of JS memory.
- **Squares are web map tiles.** They run from zoom 12 (about 8 km) down to zoom 17 (about 270 m, a height every metre),
  split as you get close. A square still loading is covered by the one above it, and the least recently seen are let go
  past 56 (phone) or 110.
- **Nothing is cut ahead.** Heights come live from Queensland's `DEM_TimeSeries_AllUsers` `exportImage` (Web Mercator,
  the box widened half a step so the edge heights fall on the square's edges; `res_value <= 2`, newest survey first, or
  `year <= N` for an older one). The photo comes from the `LatestStateProgram_AllUsers` tile cache (about 1 s a tile).
- **Explore's Free view controls.** Move and look sticks and Up and Down on a phone; W A S D, drag, Space, C and the wheel
  on a computer. Every listener is passive and each stick follows its own finger.
- **How it joins Explore.** Explore Logan's third mode button (shown with `?lidar`, hidden with `?lidar=0`, kept on the
  device as `an-lidar-beta`) opens it with `?lat=&lon=&alt=&yaw=&pitch=&y=`. Back to Explore writes `an3d-here` with
  `from: "lidar"`, so Explore opens in Free view where you were looking, with "Back from the LiDAR".
