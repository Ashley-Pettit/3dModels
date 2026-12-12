# LiDAR in Moorooka and Inverloch

The LiDAR button (the dots, key 0) in Explore Moorooka and Explore Inverloch, as Logan's: a 600 m square of LiDAR ground where you
are, drawn as points in place of the model, with the rest of the town round it. Ash, 12 December 2026: "check if moorooka and
inverloch models already have lidar or not. I want the lidar to work like it does in logan". Neither had it: the button was Logan's
only, and neither model could draw points or cut itself away.

`lidar.mjs` here is Logan's LiDAR (`town3d/logan/eo/eo.mjs`, "LiDAR in 3D, a small block where you are") made to take more than one
source. Logan keeps its own copy for now.

## What it does

- **The button** loads the square where you stand (or, flying, where you look). Pressed again on the square it goes; pressed once
  you've gone from it, it loads again where you are.
- **The card** under the top buttons: the survey and the square, **Options** (on a phone), an **X**, **Model** or **LiDAR**, the
  colours (**Photo**, **Height** with hill shading, **Change** since the first survey where there's more than one survey), a
  **Survey** slider where there's more than one, and **Load the LiDAR here** once you've gone well away.
- On a phone, going into Explore folds the card's options away so they don't cover the view while you walk (opened again while
  walking, they stay open).
- **In place of the model**: the model is cut away inside the square (the ground, roads, buildings, trees, fences and the app's
  still parts, such as Inverloch's clock), not the vehicles, you, other players, the app's moving parts, the sky or Inverloch's sea.
  Logan's cuts its vehicles too.

## Where it comes from

| Town | Ground | Colours | Surveys |
| --- | --- | --- | --- |
| Moorooka | Queensland's 1 m LiDAR ground models, live from Queensland's elevation service (the same as Logan's) | Queensland's latest aerial photo | Brisbane 2009, 2014 and 2019 |
| Inverloch | Geoscience Australia's 5 m LiDAR ground model (made from LiDAR surveys of 2001 to 2015), live from its coverage service | Height to start, or **Satellite**: the latest Sentinel-2 picture (10 m) that Inverloch's Satellite button lays on the ground, from this site | one |

Victoria's own 1 m LiDAR ground (the Vicmap Elevation 1 m DEM, and the 2022 Inverloch survey in it) is only for licensed government
users, the coastal 2.5 m DEM is a download, not a service, and Vicmap's aerial photos (Vicmap Basemaps) are a licensed product with
fees for a website, so Inverloch has the national 5 m ground and the open 10 m satellite picture. The ground is read as a 5 m grid
(120 by 120, 66 kB) and drawn a point every 2 m (a metre till 12 December 2026), each on a smooth curve through the heights round it,
so the hill shading has no 5 m steps. If Ash gets a Vicmap licence, its 1 m DEM and aerial photo would make Inverloch's as sharp as Logan's.

Inverloch's model stands its ground 1.5 times as tall as life (`Mn` in its bundle), so the LiDAR's heights are drawn 1.5 times too
(`yScale` in `town3d/inverloch/eo/eo.mjs`). Each square is then moved up or down by the middle of the gaps between it and the model's
ground (400 spots): 0.01 m at Inverloch's clock. Moorooka's model's ground is within half a metre of the 2019 survey. If a model is
ever built with another exaggeration, the console says so when a hilly square loads.

Credits: LiDAR and aerial photo © State of Queensland. Geoscience Australia's 5 m DEM from LiDAR, CC BY 4.0. Contains modified
Copernicus Sentinel data (Sentinel-2), via Microsoft Planetary Computer. A guide only.

## What it costs

As Logan's: nothing until the button is pressed. Then this file (about 25 kB), one download of heights (Moorooka 1.4 MB a survey;
Inverloch 66 kB) and a photo (Moorooka a 768 px one from Queensland, about 250 kB; Inverloch its own satellite picture, only once
Satellite is chosen), about 10 MB held, 360,000 points built 60 rows a frame, and the model's shaders compiled once more with the
cut. Inverloch's is lighter (Ash, 12 December 2026: "In Inverloch lidar is too laggy. Leave how it is in the other towns but in Inverloch
consider other options including a loading spinner if lidar is pressed"): a point every 2 m, 90,000, built 40 rows a frame (its ground
is a 5 m grid, so that's still finer than it was measured; `n` and `rows` in `SOURCES.vic`), and a spinner on the button from the moment
it's pressed and in the card till the points are drawn (`spin`; `#bsLidBtn.spin` in `app.html`). In headless Chrome its frames with the
LiDAR on went from 200 to 167 ms (133 to 150 without it), the build from about 1 s of work to a quarter of it. What's left is the
shaders compiling once with the cut (about 0.4 s there), while the spinner shows.

## The models

Their `setPoints` and `setCut` come from `tools/lidar/model_lidar.py`, which patches `town3d/moorooka/moorooka-model.js` and the
Inverloch model app.html loads, in place. Run it again after either is rebuilt (Inverloch's from ai-forge), and raise its `?v=`:

    python3 tools/lidar/model_lidar.py            # patches both
    python3 tools/lidar/model_lidar.py --check    # says whether they hold it

`inverloch-model-v73-1622cfcf.js?v=74` is v73 with the patch; `?v=75` adds `setBare` (Inverloch's only), for the Layers button's
pictures on the bare ground in Free view, as Logan's. A page holding an older model says "The LiDAR needs the newest town:
reload the page."

## Tests

- `node --test tools/test-inverloch-lidar.mjs`: the heights reader, the curve, both sources against a stand-in model, and that the
  models app.html loads hold the patch.
- `node tools/sticks/two-finger.js <town> <base> <minutes> lidar`: the two-finger test with the LiDAR button pressed first (no
  minutes: the fingers go down while it loads; 0.5: once it's drawn).
