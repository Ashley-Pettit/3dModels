# Logan LiDAR Viewer

Queensland's 1 m LiDAR survey of the ground, anywhere in the City of Logan, in 3D. No town model: only the survey, coloured by
the aerial photo, by height or as shaded relief. Ash, 12 December 2026: "Create me a new app called Logan lidar viewer. Copy Logan
3d but what we are doing is instead a lidar app. Remove the base model and just let me move around a lidar map. Consider lag
implications so it can run on a phone", then "Create this as both an Exe and Seperately something that will run on a phone with
low load time".

There are two builds of it:

| | Phone (the website) | PC (the .exe) |
| --- | --- | --- |
| Where | <https://ashley-pettit.github.io/3dModels/logan-lidar/> (install it from the browser) | [Logan-LiDAR-Viewer-Setup.exe](https://github.com/Ashley-Pettit/3dModels/releases/download/logan-lidar-latest/Logan-LiDAR-Viewer-Setup.exe) |
| Made from | this folder, by `build.py` (`tools/logan/lidar_viewer.py`) | this folder plus `desktop/logan-lidar/`, by `.github/workflows/logan-lidar-desktop.yml` |
| Size | about 38 kB of code to start | about 200 MB: Electron plus the city's squares (about 110 MB) |
| Ready-made squares | levels 12 and 13 (about 200, the city at 34 to 68 m) | levels 12 to 15 (about 2,900, the city at 4 to 68 m), offline |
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
- **Squares far away use a coarser grid**, only a capped number are held at once (110 on Balanced), and at most two new ones go
  to the GPU each frame, so arrivals never stall a gesture.
- **Fetching, caching and decoding happen in a worker** (`js/tiles-worker.js`). Every touch and pointer listener is passive, and
  Fly's sticks keep a thumb the phone cancels and hands back (Explore's rule, see `CLAUDE.md`).
- **Squares seen before open instantly**, from the device (Cache Storage), and the installed app opens offline.

Measured in headless Chrome at phone size (390 x 844): first ground 0.22 s after the page opened (local server), the first view
complete with 25 squares and about 340,000 triangles. The PC build's first view: 81 squares, about 2.7 million triangles.

## Moving round

- **Map** (the default): drag the ground; pinch or scroll to zoom; double-tap or double-click to go closer; twist two fingers to
  turn and slide them up or down to tilt. On a computer, right-drag or Ctrl-drag turns and tilts, W A S D moves, Q E turn, R F tilt.
- **Fly**: Explore's Free view. Sticks on a phone, W A S D with Space and C on a computer.
- **Go to** any of Logan's 69 suburbs (`places.json`, from `town3d/logan/map.json`), **Where I am** (phone), **Face north**,
  **Look straight down**, **Share** a link to the exact view, and **See this spot in Explore Logan**.

## Files

| File | What it is |
| --- | --- |
| `index.html`, `css/app.css` | the page; brand colours and fonts from `css/logan-brand.css` (City of Logan Brand Guidelines, June 2026) |
| `js/app.js` | the squares, the camera, the controls and everything on screen |
| `js/gl.js` | the renderer |
| `js/tiles-worker.js` | fetching, the on-device cache and decoding |
| `base/` | the ready-made squares (format in `tools/logan/lidar_bake.py`) |
| `sw.js`, `manifest.webmanifest`, `icons/` | installing it and opening offline |
| `share.jpg` | the link preview |

To bake the squares again (for example after a new survey): `python3 tools/logan/lidar_bake.py --out logan-lidar/base --levels 12 13`
(it skips squares it already has; delete the folder to fetch everything again).

## Where it comes from

LiDAR heights (the DEM time series, 1 m and 2 m) and the latest aerial photo: © State of Queensland (Department of Resources),
CC BY 4.0, live from the Queensland Government's spatial services. Ground only, no buildings or trees. A rapid prototype, not
endorsed by Council, and not to be relied on for engineering, flood or legal decisions.
