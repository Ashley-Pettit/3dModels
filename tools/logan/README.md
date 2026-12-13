# Logan's buildings

`town3d/logan/logan-model.js` is built from the `ai-forge` repository (`src/features/logan3d/`) and has been patched in
place since. The part of it that draws the city's buildings is kept here so it can be read and changed.

| File | What it is |
| --- | --- |
| `buildings-section.js` | The bundle from `const Yi=2e3,Ta=` up to `const yr=1;class Vg{`: the roof and wall colours, the box each building is drawn from, its shaders, how the buildings are laid out in 2 km tiles (`Gg`), and the big buildings kept as outlines (`Hg`) |
| `splice.py` | Puts that file into the bundle. `--check` says whether the bundle already holds it |
| `canopy.py` | Puts the bush canopy into the ground's shader (not part of the buildings section): where the ground picture is the dark green of bush, the tops of trees are drawn from the air. `--check` likewise |
| `overlay.py` | Lets a picture be laid over the ground from its shader (Services' satellite, heat, moisture and ground change layers): `setOverlay`, `overlayOpacity` and `pickGround` on the model. Run it after a rebuild, after `canopy.py`. `--check` likewise |
| `trees.py` | Keeps the tree cover's trees off the roads and out of the houses: bush trees now take the street trees' mask (no trunk on a road or within about 2 m of its edge, none in or against a house), and the mask reaches 40 m past each 250 m tile and looks at the tiles round it. Run it after a rebuild. `--check` likewise |
| `oneway.py` | Marks each carriageway of Logan's divided roads one way in `roads.bin` (flag 16; its points run the way the traffic goes, the other carriageway on its right), so the app's traffic keeps left instead of driving each carriageway both ways. Run it again after `roads.bin` is made again from source. `--check` counts them |
| `removed.py` | Adds `setRemoved` to the model, so the app can take one of its parked cars away (the striped cars, the gold car, an admin's removals) instead of drawing its own car into it. Run it after a rebuild. `--check` likewise |
| `life.py` | Adds `setStreetLife` to the model: with it off, the parked cars (the car pool) are drawn again without any and `nearestCar` finds none, and the council precinct's walkers and cars are taken out and let go, for the app's "Cars, people, planes and helicopters" switch (Ash, 12 December 2026). Run it after a rebuild, after `removed.py`. `--check` likewise |
| `bare.py` | Adds `setBare` to the model: the ground alone (and the sky), on the camera's layer 2, so the satellite, heat, moisture and ground change pictures show whole in Free view with the buildings, trees and cars gone. Run it after a rebuild. `--check` likewise |
| `roofs.py` | Lets the bundle read the roof colours and solar panels that `buildings.bin` carries after its boxes (`roofC`, passed to the shader as `aRoofC`). Run it after a rebuild. `--check` likewise |
| `roofs/` | Reads each roof from Queensland's aerial photo: `fetch.py` (the tiles, about 15 minutes), `sample.py` (each roof's colour and panels, a minute), `encode.py` (into `buildings.bin` and `map.json`). See below |
| `lidar.py` | Lets the model show a LiDAR point cloud in place of itself (`setPoints`, for the Satellite button's LiDAR in Free view): the points on the camera's layer 1, the model on 0. Run it after a rebuild, after `overlay.py`. `--check` likewise |
| `debug_handle.py` | Adds `lgDebug` to the model's handle, so Explore's crash note can read the renderer and scene (what filled a phone when it died). 11 December 2026. `--check` |
| `free_ground.py` | Lets the ground cover builder drop its working lists once its shapes are made (46 MB of JavaScript memory at phone size, 11 December 2026, when Logan stopped opening on Ash's iPhone). `--check` says whether the bundle holds it. Run it again after a rebuild. |
| `road_builder.py` | Builds the city-wide road and rail ribbons straight into typed arrays instead of plain lists, so opening Logan doesn't briefly need hundreds of megabytes (peak 712 MB to 270 MB on 2.6 million vertices; same geometry). 11 December 2026, Ash: "Crashed Logan. Worked for about 3 secs". `--check` |
| `lite_paths.py` | Lets Explore leave out the city-wide footpath strips (20 MB) when `window.anLiteRoads` is set: Logan on a touch screen at low quality, with the parked cars as the far car too (app.html). 11 December 2026, Ash's iPhone closing Logan holding 231 MB of shapes. `--check` |
| `lidar_cut.py` | Adds `setCut(planes)` to the model: its own static parts (ground, roads, rail, buildings, trees, street life, the precinct) are cut away inside a box, so the LiDAR square shows in place of the model with the town round it (Ash, 12 December 2026: "see the lidar piece in place of the model"). Not the app's own things (you, the traffic), the LiDAR or the sky. `--check` likewise. Run it again after a rebuild. |
| `carpark.py` | Puts the Logan Entertainment Centre's car park in the council precinct (`map.json`) where Queensland's aerial photo and 1 m LiDAR put it: the old one was 10 m south, 5 m west and 8 degrees off, so the survey's aisles round it showed as a loop of road on the grass (Ash, 12 December 2026: "Fix this carpark in Logan, review the lidar"). Needs `shapely`. Run it again if `map.json` is made again from source, or put its `CARPARKS` entry into ai-forge's `precinct.py`. `--check` likewise |

## Changing the buildings

1. Edit `buildings-section.js`. The shaders are written out in full; the JavaScript round them uses the bundle's own short
   names (`qt` a buffer attribute, `ni` an instanced one, `fa` an instanced geometry, `Qt` a mesh, `on` the standard
   material, `Gn` the random numbers, `N` a colour as three numbers). New names start with `lg`.
2. `python3 tools/logan/splice.py`, then `node --check town3d/logan/logan-model.js`.
3. Raise `?v=` on `logan-model.js` in `app.html` and `beta/app.html` (`TOWNS`).
4. Look at it: `python3 build.py _site`, serve `_site`, open `/logan/explore/`, and fly over a suburb, a factory estate
   and a shopping centre, high and low.

## How a building is drawn

- **Boxes** (about 170,000, from `buildings.bin`): each is the smallest rectangle round a surveyed outline, with its eave
  and roof heights. One instanced mesh for each 2 km tile draws walls and a hipped or gabled roof from 22 vertices.
  `aLay` says which wall faces the street, how many window bays the wing of an L-shaped house takes (0: a plain
  rectangle), how new the suburb is, and 0 (the drop to the garage, used while floors were raised). A house's floor is at
  the ground under its middle, and its walls go on down to below the lowest ground under it (its corners, the middles of
  its sides and its centre) as the same wall a shade darker. On a slope the uphill side is in the ground (Ash, 10 December
  2026, rather than a raised base). The L-shaped houses come first in each tile, and a second mesh (`wings`) draws
  the wing for that many instances from the same buffers.
- **Shaders:** the vertex shader places each part and picks the colours; the fragment shader draws windows, doors and
  garage doors close up, roof courses and ribs, solar panels and the clear sheets in shed roofs. It works out which way
  a wall or a roof face runs from how its place in the building's own frame changes across the screen, since an L has
  faces inside its box.
- **Outlines** (2,934 in `map.json`, `blocks`): walls as before, and the roofs as a mesh of their own (`lgBlockRoofs`)
  that knows where each point is in the building's own frame (`aBlk`, `aBlkAxis`).

Everything beyond a building's outline and heights is generated to look right, not surveyed: see
[`town3d/logan/README.md`](../../town3d/logan/README.md).

## The bush canopy

`canopy.py` holds a block of the ground's fragment shader and puts it into the bundle after the line that gives the
ground its broad light and dark. It reads the ground picture's own colour (dark and green means bush), so it needs no
data. To change how the crowns look, edit `CANOPY` in `canopy.py`, run it (it replaces the block it put in before),
`node --check town3d/logan/logan-model.js`, raise `?v=`, and look at it over Yarrabilba's bush or Daisy Hill from 100 m,
500 m and 2 km up, and from the ground inside the bush (nothing should be painted on the ground near you).

## The roofs from the aerial photo

`buildings.bin` carries, after its boxes, what Queensland's latest aerial photo shows of each roof: a palette of 255
colours, each roof's colour in it, and how much of the roof is solar panels (or that it couldn't tell). The big buildings
in `map.json` have their colour as `c`. To read them again from a newer photo:

1. `python3 tools/logan/roofs/fetch.py` (the tiles go to `/tmp/logan-roofs`, or `$LOGAN_ROOFS`: 1.3 GB)
2. `python3 tools/logan/roofs/sample.py`, then `python3 tools/logan/roofs/encode.py`
3. Raise `?v=` on `logan-model.js` and look at it from the air over Woodridge and a new estate.

The photo is asked for in Web Mercator: asked for in degrees, Queensland's image services keep their pixels square in
degrees and widen the area north and south to fit (about 12% here), so everything comes back out of place. Any new request
to them should do the same, or ask for a picture the shape the area really is in degrees.
