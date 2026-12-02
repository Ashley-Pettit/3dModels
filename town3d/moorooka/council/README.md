# Moorooka's What's here menu

It was called Council at first, then Layers. Ash, 2 December 2026: "Not the word council, that's misleading" (it isn't the
council's, it is only made from their open data), "Different word than layers", then "Actually call it what's here". The
item in its list that tells you about where you stand is called This spot, so the two don't share a name. The folder and file names (`council/`, `council.mjs`) stayed.

The floods, and Brisbane City Council's open data laid over the Moorooka 3D model: the City Plan's flood planning areas and
overland flow, stormwater pipes and pits, lots and easements, zoning, heritage and character, and the high voltage power
lines. Ash asked for it on 2 December 2026: "Onto the moorooka model add useful developer and council features. Similar to
Logan. Merge this with flood. Make it a menu and I press flood or (storm) or pipes etc".

Everything here is published data moved into the model's coordinates. Nothing is generated, guessed or filled in. Where a
source leaves something blank, or holds a placeholder (0 for a level, UNKNOWN for a size), it is left out.

It is a guide only. It is not surveyed, it is not complete, and it is not endorsed by Brisbane City Council. The app says so
for as long as a layer is showing, and points to Before You Dig Australia and the City Plan. Nobody should dig or design
from it.

The list itself no longer ends with notes (Ash, 2 December 2026: "remove the bottom 3 disclaimers from whats here as it's already a
disclaimer anyway when being used"): the card says it while a layer is on, and See the pipes says it before its camera starts.

## What it shows

**What's here** is a button in Explore Moorooka's top row, where Flood was (key L). Everyone sees it. Its list:

| Item | What it is | Source (Brisbane City Council open data) |
| --- | --- | --- |
| Flood | The floods as before (1974, 2011, 2022, and the 1 in 100 year and others): our own simulation, behind the same notice | `town3d/moorooka/floods.json`, not council data |
| Flood planning areas | The City Plan flood overlay's Brisbane River (1, 2a, 2b, 3, 4) and creek (1 to 5) flood planning areas, darker blue for 1 | `cp14-flood-overlay-brisbane-river-flood-planning-area`, `cp14-flood-overlay-creek-waterway-flood-planning-area` |
| Overland flow | The City Plan flood overlay's overland flow flood planning area | `cp14-flood-overlay-overland-flow` |
| Stormwater | 4,129 pipes (council drains green, gully connections and roof water pale green), culverts, open drains, 2,722 gullies (pale squares), 1,306 manholes (dark discs), outlets (triangles), treatment devices | `stormwater-pipe-existing`, `stormwater-gully-existing`, `stormwater-manhole-existing`, `stormwater-end-structures-existing`, `stormwater-surface-drain-existing`, `stormwater-quality-improvement-device-existing`, `structures-culvert` |
| Sewer | 3,929 sewer mains (trunk sewers wider), 27 rising mains (pink), 3,207 manholes, pump stations, and 7,670 house connections (thin, close up only) | Urban Utilities GIS Open Data: `UU_Sewer_OpenData` layers 18, 25, 20, 27, 30 |
| Water | 4,694 water mains (trunk mains wider, recycled purple), 1,610 hydrants (yellow), 1,378 valves, 7,148 house connections, the Toohey Mountain and Tarragindi reservoirs and pump stations | Urban Utilities GIS Open Data: `UU_Water_OpenData` layers 21, 15, 33, 28, 25, 24 |
| Lots | 8,242 lots (yellow), 3,396 units (pale, close up only), 1,124 easements (orange) | `property-boundaries-parcel` |
| Zoning | City Plan 2014 zones, coloured roughly as the City Plan colours them, with a key for what's in view | `cp14-zoning-overlay` |
| Heritage and character | State heritage places, local heritage areas, pre-1911 buildings, and the traditional building (neighbourhood) and dwelling house character overlays | `cp14-heritage-overlay-state-heritage-area`, `cp14-heritage-overlay-local-heritage-area`, `cp14-pre-1911-building-overlay`, `cp14-traditional-building-character-overlay`, `cp14-dwelling-house-character-overlay` |
| Power | High voltage lines (on the ground, and in the air close up, 24 m up only so they read as overhead), substations, and their easements | `cp14-regional-infrastructure-corridors-substations-high-voltage-*` |
| See the pipes through your camera | Opens [See the pipes](../../../ar/README.md) over the model: the AR view of the same stormwater, water, sewer and power, at where you are | the above |
| This spot | Where you stand (or the + in the middle of the screen when flying): the lot's address, lot and plan and area (on a road or footpath, the nearest lot), units, easements, the zone, every overlay there, and the nearest stormwater pipe, gully and manhole with their size, depth and invert levels | the above |

Lines are flat ribbons laid just over the ground, and areas one picture laid over the ground round where you are (520 m
across on foot, up to 3.6 km from high up). Both are made again, a piece a frame, when you've gone a quarter of the way to
the edge.

## What is left out, and why

- **Gas.** The gas mains (Australian Gas Networks) aren't published. The one gas pipeline Brisbane's City Plan maps (APA's high
  pressure line) doesn't pass through Moorooka.
- **From water and sewer:** removed, abandoned and proposed sewers, and model links. Water and sewer come from Urban Utilities'
  public "GIS Open Data" map services (© Urban Utilities), whose terms of use are still a placeholder. They were Ash's only until
  3 December 2026, when Ash had them shown to everyone ("Water and sewer ... add to all"). The card names Urban Utilities while
  either is on. Putting `ash: true` back on a layer in `LAYERS` makes it Ash's only again.
- **Street power lines.** Energex's network isn't open data (see Logan's Services README). Only the City Plan's high voltage
  lines are shown.
- **Development applications.** Not in Brisbane's open data portal as a map layer.
- **Some stormwater pipe materials.** Half the pipes have none recorded, and three codes (S, CSC, SUPVC) aren't explained with
  the data, so those are left out.

## Licence

Brisbane City Council's layers: © Brisbane City Council, Creative Commons Attribution 4.0 (data.brisbane.qld.gov.au). Water and
sewer: © Urban Utilities, from its GIS Open Data map (terms of use not yet published). Each layer's date is in
`index.json` and shown in the list.

## The files

| File | What it is |
| --- | --- |
| `council.mjs` | The menu and the drawing, loaded the first time What's here is pressed (`townServices` in `app.html`, with `svcMod`) |
| `index.json` | The build date, and each source dataset with its date and licence |
| `storm.json` | Pipes, drains, culverts (lines), gullies, manholes, outlets and devices (points) |
| `lots.json` | Lots, units and easements, with address, lot, plan and area |
| `zones.json` | Zones and their codes |
| `overlays.json` | Flood planning, overland flow, heritage and character areas |
| `power.json` | High voltage lines, substations, easements |
| `uu.json` | Urban Utilities' sewer and water: mains, rising mains, manholes, pump stations, hydrants, valves, house connections, reservoirs |

Points are in the model's metres (x east, z south from `town.json`'s `meta.origin`) as decimetres: a line or ring is its
first point, then each step from the one before.

To build them again: `python3 tools/council/fetch.py RAW` (downloads to RAW, not committed), then
`python3 tools/council/build.py RAW town3d/moorooka/council`, and bump `?v=` in `svcMod` in `app.html` if `council.mjs`
changed (the data files are fetched with `?v=` the build date).

## Who can see it

Everyone in Moorooka (`svcAll` in Moorooka's settings in `app.html`), because Flood is in it. To make the council layers
Ash's only, the Flood button would need to come back out of the menu for everyone else.
