# Logan LiDAR Viewer

Queensland's 1 m LiDAR survey of the ground, anywhere in the City of Logan, in 3D. No town model: only the survey, coloured by
the aerial photo, by height, or by Δ height (how far the ground has moved since the first survey). Ash, 12 December 2026: "Create me a new app called Logan lidar viewer. Copy Logan
3d but what we are doing is instead a lidar app. Remove the base model and just let me move around a lidar map. Consider lag
implications so it can run on a phone", then "Create this as both an Exe and Seperately something that will run on a phone with
low load time".

## The look and feel: Explore Logan's

Ash, 13 December 2026: "Make photo delta hight temperature work like the Logan 3d app. Aim for the look and feel of that app instead
of this one". So it has Explore Logan's look (its colours, its dark glass buttons and cards, its font, Schibsted Grotesk) in
place of the City of Logan brand it had, and works as Explore's does:

- **The top:** Settings and Share on the left, Jump to on the right (where Explore has GPS), and Explore's row of round buttons
  under it: suburb **names**, **Layers**, **LiDAR** and **Pipes**. Layers and Pipes open Explore's dark lists.
- **The card under them** has what's on, each part as Explore's: the layer (its name and date, a **date slider**, its colours and
  their ends; Heat's with Logan's median temperature that day), the **LiDAR** (the survey and the suburb, and under Options on a
  phone: the **Survey slider**, **Height** and **Δ height**), Inspect, What's here and the services showing.
- **Photo, Height and Δ height work as Explore's LiDAR does:** Height and Δ height each on or off, one at a time, the aerial
  photo when both are off. Δ height is the survey shown minus the first survey here (red lower, blue higher, grey within 0.3 m,
  full at 2 m); at the first survey it says to slide to a later one. Moving the survey slider on the photo turns Δ height on.
  Height uses Explore's colours (green low ground, sand, brown, pale hills).
- **Heat (temperature), moisture and ground change** use Explore's colours and its date slider; the See through switch is gone,
  as in Explore.
- **Services** are drawn in Explore's colours.
- **The icon and the share card** are in Explore Logan's style too: a block of ground on a lilac sky (its top a LiDAR hill of dots in
  Explore's height colours), and a card with the hills of Logan in 3D, the icon, the name and Explore's chips. Made with
  headless Chrome from SVG and a screenshot of the app (13 December 2026).
- **Prototype information** (a computer only): a small button beside Share opens the same disclaimer as Explore Logan's (Ash, 15
  December 2026: "Yep to same btn on lidar viewer"). Change the words in both (`#bsProtoInfo` in `app.html`).
- The "Rapid prototype · not endorsed by Council" strip went with the City of Logan bar; "not endorsed by Logan City Council"
  stays in Settings, the lists and the evidence.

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

As Explore Logan's Free view (Ash, 12 December 2026: "Use controls like from Logan 3d", then "controls like Logan 3d free view
plz. For mobile aswell"): drag the view to move, pinch to zoom about the middle, two fingers to turn, double-tap to go closer. A
phone also has Free view's **Look stick** (bottom left: turn and tilt where you are, faster the further it's pushed) and **Up** and
**Down** (bottom right, hold them). Two fingers up or down no longer tilt, as in Explore, where that's off unless switched on. The
stick keeps a thumb the phone cancels and hands back (Explore's rule, `CLAUDE.md`). On a computer: scroll zooms, right-drag (or
Ctrl-drag) looks round, W A S D move, Space up, C down, Shift faster, Q E turn, R F tilt, + − zoom. Also **Face north**,
**Share** a link to the exact view, and **See this spot in Explore Logan**. (Where I am and Look straight down came out the same
day: Ash, "Remove go to my location, remove the top down adjustment".)

**Where you are** (bottom left, on a computer only since Ash's "Remove the suburb top left on phones"): a small map of Logan with its suburbs, you as a dot with the way you face, the patch of ground on
the screen, and the suburb in the middle of the view. Tap it for a bigger map with the suburb names, and tap that to go anywhere
(Ash: "Sometimes it's hard to find where I am"). The outlines are `outline.json`, from Explore Logan's boundary and suburbs.

The colours and the survey are in the LiDAR part of the card (above). On a phone that part is one row until **Options** (or the
LiDAR button) opens it. Δ height fetches the first survey's heights for each square in the worker and compares them in the shader.

## From Explore Logan

Ash, 12 December 2026: "Merge in the features from Logan 3d that feel relevant like jump to".

- **Jump to** (J): any address in Logan (Queensland's address finder, `QldLocator`), Explore Logan's places, parks and rivers with
  its words about each (`places.json` "spots", from `town3d/logan/logan-model.js`), the whole city, and the 69 suburbs.
- **Over the ground** (in Layers), one at a time, with its part of the card (its date or flood on a slider, its colours and an X):
  the **satellite** photo, **heat**, **moisture** and **ground change** between LiDAR surveys (`town3d/logan/eo/`, see its README;
  in Explore's colours), and the **floods** (`town3d/logan/flood-*.png`). A flood's water levels are compared with
  the 1 m LiDAR at every pixel, so the water's edge is as sharp as the survey. Floods keep Explore Logan's not-official notice
  (accepted once a session) and banner. Nothing is fetched until a layer is picked.
- **Layers** and **Pipes** are Explore Logan's lists (Ash, 12 December 2026: "Make those btns more like Logan 3d", "I can't see
  temperature or some of the other things needed"). Layers: the flood; Property (lots, applications, What's here); Around town
  (power and gas, the street, parks, phone towers); Inspect a spot; Over the ground (Satellite, Heat (temperature), Moisture, Ground
  change). Pipes: water, sewer, stormwater and What's here, with Explore's Before You Dig line. Stretching the heights and the
  graphics are in Settings.
- **Inspect** (I, in Layers): tap a spot for its address (or lot and plan), its ground height in every LiDAR survey and the
  change between them, and the Queensland Government's aerial photos of it year by year. **Copy this evidence** copies it as text.
- **Services, for everyone** (in Layers): Explore Logan's water, sewer and stormwater pipes, power and gas, phone towers, street
  and park bits and development applications (`town3d/logan/services/`, see its README), drawn on the ground around the view
  (`js/services.js`): the 1 km tiles close up, the city-wide trunk lines further out. As in Explore Logan (for everyone there since
  10 December 2026) they show for everyone (Ash, 12 December 2026: "Anyone to see services"), with "Never dig or design from this:
  use Before You Dig Australia". Tap to view lists the services within 40 m of the spot. ("A guide only" came off
  the screen on 12 December 2026: Ash, "Remove a guide only".)
- **Lots, zoning and easements, and What's here** (Ash, 12 December 2026: "Add those 2 things"), from Explore Logan's site check
  (`town3d/logan/services/site.json` and `l/`, council's Property Report and Easements layers; see that README's "The site check"),
  for everyone too. The lots are white outlines with a thin dark edge, easements dashed violet, drawn under about 370 m up.
  **What's here** (in Layers or Pipes) puts a + in the view (in the middle of what the card and a phone's buttons leave) and names
  the lot under it in the card (yellow on the ground): address, lot and plan, area, zone and division, how many overlays, any easement, and the nearest application.
  **Full report** has all of it (every overlay by name and code, the easements, up to eight applications with council's links,
  the services within 40 m and the data's dates), and **Copy this report**. Turning What's here on turns the lots on. Tap to view
  names the tapped spot's lot too.

While the squares sharpen there's only a thin line under the top of the screen; the message in the middle shows only before the
first ground appears, or when something's wrong (Ash: "Make the sharpening thing less invasive").

## Files

| File | What it is |
| --- | --- |
| `index.html`, `css/app.css` | the page, in Explore Logan's look (`css/logan-brand.css`, the City of Logan brand it had, is no longer used) |
| `js/app.js` | the squares, the camera, the controls and everything on screen |
| `js/gl.js` | the renderer |
| `js/tiles-worker.js` | fetching, the on-device cache and decoding |
| `base/` | the ready-made squares (format in `tools/logan/lidar_bake.py`) |
| `places.json` | the suburbs, and Explore Logan's places for Jump to |
| `outline.json` | Logan's boundary and suburbs (simplified to 20 m) for Where you are |
| `js/services.js` | Ash's services layer, the lots and What's here |
| `sw.js`, `manifest.webmanifest`, `icons/` | installing it and opening offline |
| `share.jpg` | the link preview |

To bake the squares again (for example after a new survey): `python3 tools/logan/lidar_bake.py --out logan-lidar/base --levels 12 13 14`
(it skips squares it already has; delete the folder to fetch everything again).

## Where it comes from

LiDAR heights (the DEM time series, 1 m and 2 m) and the latest aerial photo: © State of Queensland (Department of Resources),
CC BY 4.0, live from the Queensland Government's spatial services. Ground only, no buildings or trees. A rapid prototype, not
endorsed by Council, and not to be relied on for engineering, flood or legal decisions.
