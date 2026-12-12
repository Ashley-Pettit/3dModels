# Logan LiDAR Viewer

Queensland's 1 m LiDAR survey of the ground, anywhere in the City of Logan, in 3D. No town model: only the survey, coloured by
the aerial photo, by height, by the change since an earlier survey, or as shaded relief. Ash, 12 December 2026: "Create me a new app called Logan lidar viewer. Copy Logan
3d but what we are doing is instead a lidar app. Remove the base model and just let me move around a lidar map. Consider lag
implications so it can run on a phone", then "Create this as both an Exe and Seperately something that will run on a phone with
low load time".

There are two builds of it:

| | Phone (the website) | PC (the .exe) |
| --- | --- | --- |
| Where | <https://ashley-pettit.github.io/3dModels/logan-lidar/> (install it from the browser) | [Logan-LiDAR-Viewer-Setup.exe](https://github.com/Ashley-Pettit/3dModels/releases/download/logan-lidar-latest/Logan-LiDAR-Viewer-Setup.exe) |
| Made from | this folder, by `build.py` (`tools/logan/lidar_viewer.py`) | this folder plus `desktop/logan-lidar/`, by `.github/workflows/logan-lidar-desktop.yml` |
| Size | about 38 kB of code to start | about 200 MB: Electron plus the city's squares (about 110 MB) |
| Ready-made squares | levels 12 to 14 (about 770, the city at 17 to 68 m, about 28 MB) | levels 12 to 15 (about 2,900, the city at 4 to 68 m), offline |
| Detail | Auto: Balanced, lowering resolution if frames run slow | Auto: the PC's sharpest (more squares, 512 px photos close up, further view) |
| Kept on the device | up to 800 pieces | up to 9,000 pieces |
| Updates | a bar offers the new version (version.json) | downloads it in the background, then "Restart to update" |

## How it stays quick on a phone

- **No three.js.** `js/gl.js` is a small WebGL 2 renderer that does only what the viewer needs, so the code to start is about
  38 kB gzipped instead of three.js's 640 kB.
- **The city shows at once.** The coarse squares over all of Logan are files on this site (`base/`, baked by
  `tools/logan/lidar_bake.py`, about 34 kB a square with its photo), so the first ground is drawn in a fraction of a second; the
  sharp squares then stream from Queensland's elevation service as you look.
- **It only draws when something changed** (you moved, a square arrived, a setting changed). A still view costs nothing.
- **The resolution follows the frame rate** (Detail: Auto): it steps down when frames run slow and back up when they're quick.
- **Squares far away use a coarser grid**, only a capped number are held at once (130 on Balanced), and at most two new ones go
  to the GPU each frame, so arrivals never stall a gesture.
- **Lower resolution first, then sharper.** After a jump or a long move the view first fills with bigger, coarser squares (the
  split distance starts at half on a phone), then sharpens as the queue empties, so more of the LiDAR shows sooner (Ash, 12
  December 2026: "On phone try to load more lidar but in lower res until it has time to load properly"). A square isn't merged
  back into a coarser one while that happens.
- **Fetching, caching and decoding happen in a worker** (`js/tiles-worker.js`). Every touch and pointer listener is passive, and
  Fly's sticks keep a thumb the phone cancels and hands back (Explore's rule, see `CLAUDE.md`).
- **Squares seen before open instantly**, from the device (Cache Storage), and the installed app opens offline.

Measured in headless Chrome at phone size (390 x 844): first ground 0.22 s after the page opened (local server), the first view
complete with 25 squares and about 340,000 triangles. The PC build's first view: 81 squares, about 2.7 million triangles.

## Moving round

As Explore Logan's map (Ash, 12 December 2026: "Use controls like from Logan 3d"): drag the view to move, pinch to zoom about the
middle, two fingers to turn, both fingers up or down to tilt, double-tap to go closer. On a computer: scroll zooms, right-drag (or
Ctrl-drag) looks round, W A S D move, Space up, C down, Shift faster, Q E turn, R F tilt, + − zoom. Also **Face north**,
**Share** a link to the exact view, and **See this spot in Explore Logan**. (Where I am and Look straight down came out the same
day: Ash, "Remove go to my location, remove the top down adjustment".)

**Where you are** (top left): a small map of Logan with its suburbs, you as a dot with the way you face, the patch of ground on
the screen, and the suburb in the middle of the view. Tap it for a bigger map with the suburb names, and tap that to go anywhere
(Ash: "Sometimes it's hard to find where I am"). The outlines are `outline.json`, from Explore Logan's boundary and suburbs.

**The ground's card** (bottom left) replaced the old readout (Ash: "Remove the info at bottom left. Add height and delta height.
Allow me to change the survey"): **Photo**, **Height** (with its key, metres above sea level) or **Change** (the ground's height
now minus an earlier survey's, Ruby lower and Olympic Blue higher, pale within 0.3 m, the surveys' own difference), and the
**survey** to show (and, for Change, the earlier one). Change fetches the earlier survey's heights for each square in the worker
and compares them in the shader.

## From Explore Logan

Ash, 12 December 2026: "Merge in the features from Logan 3d that feel relevant like jump to".

- **Jump to** (J): any address in Logan (Queensland's address finder, `QldLocator`), Explore Logan's places, parks and rivers with
  its words about each (`places.json` "spots", from `town3d/logan/logan-model.js`), the whole city, and the 69 suburbs.
- **Over the ground** (in Layers), one at a time, with a card for its date or flood, its key, See through and an X:
  the **satellite** photo, **heat**, **moisture** and **ground change** between LiDAR surveys (`town3d/logan/eo/`, see its README;
  coloured here with brand colours), and the **floods** (`town3d/logan/flood-*.png`). A flood's water levels are compared with
  the 1 m LiDAR at every pixel, so the water's edge is as sharp as the survey. Floods keep Explore Logan's not-official notice
  (accepted once a session) and banner. Nothing is fetched until a layer is picked.
- **Tap to view** (I, the pin): tap a spot for its address (or lot and plan), its ground height in every LiDAR survey and the
  change between them, and the Queensland Government's aerial photos of it year by year. **Copy this evidence** copies it as text.
- **Services, Ash's only** (in Layers): Explore Logan's water, sewer and stormwater pipes, power and gas, phone towers, street
  and park bits and development applications (`town3d/logan/services/`, see its README), drawn on the ground around the view
  (`js/services.js`): the 1 km tiles close up, the city-wide trunk lines further out. Like Explore Logan they show only for Ash
  (Explore's player name on this website, or the name in About in the PC app) until council says otherwise, with "a guide only,
  never dig or design from this: use Before You Dig Australia". Tap to view lists the services within 40 m of the spot.

While the squares sharpen there's only a thin line under the top of the screen; the message in the middle shows only before the
first ground appears, or when something's wrong (Ash: "Make the sharpening thing less invasive").

## Files

| File | What it is |
| --- | --- |
| `index.html`, `css/app.css` | the page; brand colours and fonts from `css/logan-brand.css` (City of Logan Brand Guidelines, June 2026) |
| `js/app.js` | the squares, the camera, the controls and everything on screen |
| `js/gl.js` | the renderer |
| `js/tiles-worker.js` | fetching, the on-device cache and decoding |
| `base/` | the ready-made squares (format in `tools/logan/lidar_bake.py`) |
| `places.json` | the suburbs, and Explore Logan's places for Jump to |
| `outline.json` | Logan's boundary and suburbs (simplified to 20 m) for Where you are |
| `js/services.js` | Ash's services layer |
| `sw.js`, `manifest.webmanifest`, `icons/` | installing it and opening offline |
| `share.jpg` | the link preview |

To bake the squares again (for example after a new survey): `python3 tools/logan/lidar_bake.py --out logan-lidar/base --levels 12 13 14`
(it skips squares it already has; delete the folder to fetch everything again).

## Where it comes from

LiDAR heights (the DEM time series, 1 m and 2 m) and the latest aerial photo: © State of Queensland (Department of Resources),
CC BY 4.0, live from the Queensland Government's spatial services. Ground only, no buildings or trees. A rapid prototype, not
endorsed by Council, and not to be relied on for engineering, flood or legal decisions.
