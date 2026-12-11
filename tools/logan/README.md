# Logan's buildings

`town3d/logan/logan-model.js` is built from the `ai-forge` repository (`src/features/logan3d/`) and has been patched in
place since. The part of it that draws the city's buildings is kept here so it can be read and changed.

| File | What it is |
| --- | --- |
| `buildings-section.js` | The bundle from `const Yi=2e3,Ta=` up to `const yr=1;class Vg{`: the roof and wall colours, the box each building is drawn from, its shaders, how the buildings are laid out in 2 km tiles (`Gg`), and the big buildings kept as outlines (`Hg`) |
| `splice.py` | Puts that file into the bundle. `--check` says whether the bundle already holds it |
| `canopy.py` | Puts the bush canopy into the ground's shader (not part of the buildings section): where the ground picture is the dark green of bush, the tops of trees are drawn from the air. `--check` likewise |
| `overlay.py` | Lets a picture be laid over the ground from its shader (Services' satellite, heat, moisture and ground change layers): `setOverlay`, `overlayOpacity` and `pickGround` on the model. Run it after a rebuild, after `canopy.py`. `--check` likewise |
| `trees.py` | Keeps the tree cover's trees off the roads and out of the houses: bush trees now take the street trees' mask (no trunk on a road or within about 2 m of its edge, none in or against a house), and the mask reaches 40 m past each 250 m tile and looks at the tiles round it. Since 10 December 2026 the mask also takes the paths and the railway (5 m either side of each track). Run it after a rebuild; it also brings a bundle patched by an earlier version of itself up to date. `--check` likewise |
| `streets.py` | The streets and the railway close up: the railway drawn as a track (ballast, sleepers, rails, masts) and as the map's sign for one from far off; the streets lowered to 0.22 m over the ground, with each stretch lifted clear of the ground under its edges; parked cars standing on their street; street lights and parked cars kept out of every street and off the railway. Run it after a rebuild, after `trees.py`. `--check` likewise. See below |
| `offroad.py` | Takes the precinct's trees, street lights and power poles off the asphalt, in `map.json` (not the bundle): moved to the ground beside it, or taken out where there is none near. Needs `shapely`. `--check` says what stands on asphalt and changes nothing |
| `oneway.py` | Marks each carriageway of Logan's divided roads one way in `roads.bin` (flag 16; its points run the way the traffic goes, the other carriageway on its right), so the app's traffic keeps left instead of driving each carriageway both ways. Run it again after `roads.bin` is made again from source. `--check` counts them |
| `removed.py` | Adds `setRemoved` to the model, so the app can take one of its parked cars away (the striped cars, the gold car, an admin's removals) instead of drawing its own car into it. Run it after a rebuild. `--check` likewise |
| `bare.py` | Adds `setBare` to the model: the ground alone (and the sky), on the camera's layer 2, so the satellite, heat, moisture and ground change pictures show whole in Free view with the buildings, trees and cars gone. Run it after a rebuild. `--check` likewise |
| `roofs.py` | Lets the bundle read the roof colours and solar panels that `buildings.bin` carries after its boxes (`roofC`, passed to the shader as `aRoofC`). Run it after a rebuild. `--check` likewise |
| `roofs/` | Reads each roof from Queensland's aerial photo: `fetch.py` (the tiles, about 15 minutes), `sample.py` (each roof's colour and panels, a minute), `encode.py` (into `buildings.bin` and `map.json`). See below |
| `lidar.py` | Lets the model show a LiDAR point cloud in place of itself (`setPoints`, for the Satellite button's LiDAR in Free view): the points on the camera's layer 1, the model on 0. Run it after a rebuild, after `overlay.py`. `--check` likewise |
| `free_ground.py` | Lets the ground cover builder drop its working lists once its shapes are made (46 MB of JavaScript memory at phone size, 11 December 2026, when Logan stopped opening on Ash's iPhone). `--check` says whether the bundle holds it. Run it again after a rebuild. |
| `road_builder.py` | Builds the city-wide road and rail ribbons straight into typed arrays instead of plain lists, so opening Logan doesn't briefly need hundreds of megabytes (peak 712 MB to 270 MB on 2.6 million vertices; same geometry). 11 December 2026, Ash: "Crashed Logan. Worked for about 3 secs". `--check` |
| `debug_handle.py` | Adds `lgDebug` to the model's handle, so Explore's crash note can read the renderer and scene (what filled a phone when it died). 11 December 2026. `--check` |
| `lite_paths.py` | Lets Explore leave out the city-wide footpath strips (20 MB) when `window.anLiteRoads` is set: Logan on a touch screen at low quality, with the parked cars as the far car too (app.html). 11 December 2026, Ash's iPhone closing Logan holding 231 MB of shapes. `--check` |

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

## The streets and the railway

`streets.py` holds its changes as pairs of text (what the bundle has, what it should have), like `trees.py`. What to know
before changing them:

- **Heights.** The ground is at 0. The precinct's own ground, and every car, stand 0.25 m up. Streets are ribbons laid on
  the ground and lifted in their shader: asphalt 0.22 m, kerb 0.18 m, footpath 0.2 m, the railway's bed 0.26 m and its
  track 0.3 m; driveways 0.2 m (`buildings-section.js`). Keep the streets under 0.25 m or the cars sink into them
  (Ash, 10 December 2026: "Cars are inside of roads"; they were at 0.45 m). The app raises its traffic by `roadUp`
  (0.2 m, `TOWNS.logan` in `app.html`) outside the precinct; the car you drive is drawn 0.2 m up by the model already.
- **A ribbon follows the ground at its points only.** `Cn.add` now checks three places along each edge of each stretch
  and lifts the stretch by the most the ground stands above it. Without that, lowering the streets let the ground show
  through 81 of them. It costs a few tenths of a second when the model loads.
- **Street life** (`D_` in the bundle: lights, parked cars, the railway's masts) is made a 250 m square at a time as you
  move. `lgClear(x, z, pad, skip)` says whether a spot is clear of every street by `pad` metres; `lgRailAt(x, z, skip)`
  how far the nearest track is. Anything new that stands beside a street should ask them.
- **The railway's two looks** are in the ribbon's shader (`street: "rail"` and `"railbed"` in `Pn`): the track where
  `uStreet` is 1 (within about 650 m), the map's sign beyond 1,500 m. Inside a detailed area's box the track ribbon
  draws only its sleepers, since the precinct's ground has its own bed and rails.

To check a change across the whole city without opening it, run the bundle's own code in Node: pull `D_` (or `class Cn`
and `La`) out of `logan-model.js` as text, give it stand-ins for the three.js classes it names, and count what it makes
against `roads.bin` and `map.json`'s `rail`. That is how the numbers in [`town3d/logan/README.md`](../../town3d/logan/README.md)
were counted. Then look at it: a divided road, a side street's mouth, the railway from 5 m, 70 m and 900 m up, the
precinct's car parks, and a parked car from the side.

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
