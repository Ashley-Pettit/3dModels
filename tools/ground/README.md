# Tidying a town's ground plan by inference

No imagery: only the street lines (`town.json`), property boundaries (the Queensland cadastre, `parcels.geojson`),
building outlines and the ground plan itself (`surface/*.webp`).

1. Decode the surface blocks into one map of kinds (lawn, asphalt, concrete) and rasterise the buildings and the
   property boundaries on the same 0.4 m grid (`kind.npy`, `roof.npy`, `lots.npy`, `cw.npy`, `geo.json` beside
   these scripts; see `base.py`).
2. `python3 clean.py`: verges, car parks and scraps (rules at the top of the file) into `kind_new.npy`.
3. Re-encode only within 6 cells of a change: 128 + 80 x signed distance (m) per kind, lossless WebP.
4. `python3 paths_fix.py town.json town_new.json <dir>`: footpaths joined up along each street.

## Moorooka beyond the designed square (the whole suburb)

Inference only, from the street lines, the cadastre (`parcels.geojson`), buildings, trees and sports fields. Pools
are the one thing read off the aerial photograph (`scripts/moorooka/find_pools.py` in ai-forge writes `pools.json`).

1. `python3 suburb_streets.py town.json parcels.geojson`: carriageway widths from each street's road reserve, and
   which sides have a footpath (written to `town.json`).
2. `python3 suburb_ground.py town.json parcels.geojson surface/ <work> --pools pools.json --write`: designs the 15
   squares of 4 x 4 blocks round the designed square (about 2.5 minutes each; `--only R,C` for some) and writes the
   blocks and `surface/index.json`. Also leaves each property's frame in `<work>` for the next two steps. Run it for
   square 1,1 too (the designed square: frames only, its blocks are not touched).
3. `python3 suburb_cars.py <town.json from before step 1> town.json <work>`: parked cars to suit.
4. `python3 suburb_yards.py town.json <work> surface/ pools.json yards.bin`: what stands in the backyards.

## Moorooka tidied (14 November 2026)

Ash: "Fix up footpaths so that they don't end randomly. Make sure the footpaths use straight lines not wavey ... There
are random bits of footpath on concrete that don't make sense or where grass should be ... Where roads connect try to
connect them properly ... without using satellite images", and "check again for random patches of footpaths, concrete
or grass in spots that don't make sense ... making minimal changes".

- `python3 tidy.py surface/ town.json parcels.geojson <work> --write` (about 1.5 minutes a square; `--only R,C` for
  some): specks and slivers, stray patches by what surrounds them, footpath gaps under 30 m joined and lone stubs taken
  out, then every block stored again with each kind's distance smoothed over 0.28 m. The rules are at the top of the
  file. Across the suburb it changed about 16,000 m2 (0.15%) and joined about 2,000 footpath gaps.
- The wobble Ash saw close up was the plan's 0.2 m pixel steps along slanting edges (the model draws an edge where two
  kinds' stored distances meet). The stronger smoothing makes those edges straight.
- `python3 shops.py town.json parcels.geojson shops.json`: where each business's sign goes (see `MOO_FRONTS` in
  `app.html`).

## Moorooka: footpaths to the corner (14 November 2026, second round)

Ash: "Improve, fix roads, footpaths ... No satitile photos for roads or footpaths."

`tidy.py` gained a rule per block side (a side of a street between one side street and the next), still from the plan
and the street lines alone. Only stretches of 8 m or more count as footpath (shorter pieces are crossovers):

- a footpath carries on across a break, and on to the side street's kerb at each end (so the paths either side of a
  side street line up to cross it), where that is 40 m or less and the footpath already runs along a third or more of
  the side, or 12 m or less where it runs along less;
- past that nothing is laid: the plan gives no reason to think there is a footpath there, and a made-up one outside
  someone's house is worse than a path that stops;
- an end still left in the grass, not at a crossover, gets a short link across the verge to the kerb;
- concrete with a road just beyond it (a median, an island) is not taken for a footpath;
- path is laid only where the line is not paved already, so crossovers and existing paths are left exactly as they are.

Two mistakes on the way, worth knowing before changing these rules:

- The first try laid the path's full width along every stretch the scan could not measure, which put a 0.2 m sliver
  beside paths that were already there (and a second run added another): about five times the change for no gain.
  Check a rule by running it twice: the second run should lay next to nothing.
- It also ran a path to the end of the side however far that was (119 m in one place) and let crossovers count towards
  the third. Tag what each rule paints (a second image, one value per rule) and add up how much of it was already
  paved: that showed both.

Totals are in the pull request that brought this in.

## Moorooka: drives, paths, fences, trees and light poles to suit the Street View houses (20 November 2026)

Ash: "With the new houses ... you'll need to reconnect paths, fix driveways and fences", then "now houses are good, just need
to fix paths, then remove trees and move trees slightly off paths" and "Also light poles on paths".

The houses' fronts (`MOO_LITE` in `app.html`: driveway `d`, gate `gap`) came from Street View, but the ground under them was
designed by rule, so drives met the fence where there was no opening and gates opened onto grass. The ground is made to agree
with the fronts outside the designed square; inside it (blocks 4 to 7, drawn from the aerial) the ground is trusted and the
fence is cut to suit.

1. `python3 fronts_ground.py app.html town.json surface/ yards.bin <work> --write` (about 8 minutes):
   - per house front: a rule drive within 3.5 m of the Street View drive is left; otherwise it is taken out (lawn, the
     footpath across the verge kept) and a drive 2.8 to 6 m wide is laid from the house (or 8 m in) to the kerb, with a
     crossover over the verge;
   - a path from each gate to the footpath where there is none;
   - the blocks are re-encoded only within 10 pixels of a change, and slivers left by a taken-out drive are tidied;
   - trees on concrete, within 0.6 m of it or on a street move to the nearest clear spot within 4 m (not under a roof),
     else go; trees in car parks are left;
   - cars move with their drive or go, and cars across a new crossover go; front fences in `yards.bin` (kind 13) on a
     Street View front go (the house's own fence is drawn), and yard things on new paving go (not pools);
   - writes `<work>/cuts.json`: where paving crosses each fenced front.
2. `python3 fronts_cuts.py app.html <work>/cuts.json`: each house's `gap` and `d` become `c`, the openings in its fence
   (the model draws no fence across them). Business fronts (`p`) are left alone.
3. Light poles: rebuild, read where the model puts each pole (`window.anLampSpots`, x, y, z and heading per pole), then
   `python3 lamps_fix.py town.json surface/ <spots.json> --write`: a pole on or within 0.35 m of paving, or on the street,
   moves along the kerb (up to 8 m) and across the verge (0.5 to 4.5 m out) to the nearest clear spot, not in a building;
   on a paved shopfront verge it stands 0.6 m behind the kerb. Written to `town.json` as `lampFix`.

## Moorooka: half-chain streets at their real width (1 December 2026)

`python3 narrow_streets.py <repo> <parcels.geojson> --write`: local streets that crowd a narrow road reserve (about 10 m, property line
to property line) drawn at the reserve less 4 m and moved to its middle where they are off it; the ground plan, footpath offsets and
parked cars to suit. The rules are at the top of the file. Then `off_roads.py` for any tree or fence the moved streets reach.

## Inverloch round the town centre (9 December 2026)

Ash: "Up close I prefer the look of the terrain in moorooka", then "Do 2 not in the town centre but the areas just around
it". `inverloch/inv_ground.py` is `suburb_ground.py` made for Inverloch, still from the plan alone (no imagery):

1. The property boundaries are Vicmap Parcel (State of Victoria, CC BY 4.0), from the open WFS:
   `https://opendata.maps.vic.gov.au/geoserver/wfs?service=WFS&version=1.1.0&request=GetFeature&typeName=open-data-platform:v_parcel_mp&outputFormat=application/json&bbox=145.7110,-38.6430,145.7420,-38.6240,EPSG:4326&maxFeatures=20000`
   (GDA2020 sits within a few decimetres of the model's frame; checked against the streets and houses).
2. `python3 inv_ground.py <town3d/town.json> <parcels.geojson> town3d/inverloch-surface <work> --write` (about 6 minutes)
   designs 64 blocks of 204.8 m at 0.2 m, rows -6 to 1 and columns -6 to 3 of a grid from the model's origin, and writes
   `town3d/inverloch-surface/<row>_<col>.webp` and `index.json` (about 5.5 MB in all). Bump the `?v=` on the list in
   `app.html` when the blocks change.
3. What is drawn: each house lot as on Moorooka (lawn, driveway and crossover, front path, garden bed, patio), units' shared
   drives, sealed yards round shops and halls, verges as lawn with a footpath (both sides of highways and connectors, the
   wider-verge side of a local street with 2.8 m or more), and the carriageway a little inside the model's own road.
   What keeps the ground picture (the lowest bit of red is 0): crown land and holdings over 6,000 m2 (the foreshore,
   reserves, paddocks), lots with nothing built on them (as often dune or bush as lawn), unmade road reserves, the sea, and
   the town centre (the app's own centre and every shop, office or hall within 320 m of it, taken together).
4. The model (ai-forge `inverloch3d/surfaceStreaming.ts`, model v65 on) holds up to nine blocks near the camera and draws
   them with Moorooka's surfaces out to about 160 m; not on the low tier or a device reporting 4 GB or less.

### The whole town, and the beach left alone (10 December 2026)

Ash: "we've covered the beach in grass. Undo that. The sand was previously perfect as it was. Also the grass needs to stretch
out further as at Norman Rd the grass is not there. Anywhere except the massive open paddocks should have grass".

- The grid is now the whole town: rows -7 to 4 and columns -15 to 14 (about 6 km by 2.5 km). The parcels are fetched for
  `bbox=145.689,-38.651,145.768,-38.619` in 4 x 2 tiles (each under the WFS's 20,000), deduplicated by id.
- The beach and the water never carry the grass bit: from the model's own `ground.webp` and `height.png` (beside `town.json`),
  sand (warm, pale, not grey) below 8 m within 150 m of the water, closed over 14 m so the darker bands across a beach are
  beach too, and everything below the water line. (Model v68 read only bright sand as sand, so wet and darker sand became lawn.)
- A holding left to the picture over 2 ha (`PADDOCK`) that is not crown land and has nothing large built on it keeps its
  picture, grass and all; smaller open lots and reserves still get the grass bit.
- Norman Road: `--norman norman.json` takes the model's own houses there (the made-up ones it leaves out, the surveyed roofs
  and the hand-built houses in their place), so lawns and driveways go with the real houses. Make it with
  `inverloch/norman_export.ts` (see its first lines).
- Blocks already made keep their kinds and designed bit (`--patch-from` a copy of the old blocks); only the grass bit is
  remade:
  `python3 inv_ground.py town3d/town.json parcels.geojson town3d/inverloch-surface <work> --norman norman.json --patch-from <old copy> --write`
  (about 20 minutes). The preview `K_<row>_<col>.png` shows the grass bit in dark green.

## Moorooka: streets, footpaths and fences from the LiDAR and the photo (12 December 2026)

`tools/ground/lidar/`, run from the repository root, with `MOO_WORK` a scratch folder for the downloads:

1. `python3 tools/ground/lidar/fetch_lidar.py 70`: the Brisbane 2019 LiDAR ground (raster 70 of Queensland's
   `Elevation/DEM_TimeSeries_AllUsers` service) over the model's box, on a 1e-5 degree grid (about 1 m), into `MOO_WORK/lidar/`.
   The aerial photo is fetched in 200 m tiles at 0.2 m on first use (`lidar_common.aerial`, `aer_at`).
2. `python3 tools/ground/lidar/road_fit.py`: per street side, 30 m windows where the LiDAR's gutter (`gutters.py`: the first valley
   1.8 to 9 m out with a rise of 5 cm or more within a metre beyond it, in cross-sections averaged over 12 m) is 1.2 m or more from the
   model's kerb and the photo agrees (verge between them, or asphalt). Writes `MOO_WORK/lidar/road_fit.json`. A side is changed
   when it is 1.5 m or more too wide along half the street or more (class 2 and 3, two-way): pass those as `{road: {"r"|"l": metres}}`.
3. `python3 tools/ground/lidar/lidar_streets.py . <selection.json> --write`: the streets brought in, as narrow_streets.py does it.
4. `python3 tools/ground/lidar/footpaths_photo.py . <photo tiles dir> --write`, then `fences_off_paths.py . --write`.
5. `python3 tools/ground/lidar/ground_sync.py . <copy of surface/ from before 3> --write`: the ground pictures to match.

The photo's footpath test: pale paving (low saturation and bright, or the warm beige of older concrete) in a band 0.8 to 2.6 m wide
along 40% or more of a 40 m stretch, between the kerb and the property line. Grass is green or straw-coloured with green at least
red; asphalt is darker than 0.5 and greyish. Trees and shade read as neither, which is why a verge under trees is left alone.

### Footpaths from OpenStreetMap (12 December 2026, later)

6. `MOO_WORK=... python3 tools/ground/lidar/footpaths_osm.py . --write`: footpaths where OpenStreetMap has them mapped, and none
   where it says a side has none (see the tool's own notes). It fetches OpenStreetMap's footways and streets from the Overpass API
   into `MOO_WORK/osm/` on first use (the streets in six pieces: the whole box at once times out), moves them about 2 m north onto
   the model (a smooth shift from OpenStreetMap's streets against the model's), then works side by side. `--debug x0 z0 x1 z1 out.png`
   (more than one allowed) draws a box: the plan before, after, and after with OpenStreetMap's lines (red) and what was drawn
   (blue); `--removed out.json` lists the loose pieces it grassed. Then step 5 with a copy of `surface/` from before. Since the
   night of 12 December 2026 it also designs each roundabout as a whole and joins up path ends near junctions (its notes say how);
   `FP_DUMP=file` saves the plan round the roundabouts just before that pass, to work on it alone. Since 13 December 2026 a side
   nothing can read takes after its street (the context pass), and `FP_SIDES=file` writes each side's status (`FP_SIDES_ONLY=1`
   stops there). Run it on the plan as it is now (it redoes its own work the same way): starting from the plan before the first
   pass would undo what came after it, like the yards that were asphalt. Then `things_off_paths.py` and `fences_off_paths.py`, so
   trees, letterboxes, bins and fences come off any new path.
