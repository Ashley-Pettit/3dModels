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

**Flood** is back as its own button (Ash, 9 December 2026: "Move the flood related stuff into flood. Overland flow and flood
planning areas. Leave stormwater pipes where they are"). Its list has the floods as before (1974, 2011, 2022, and the 1 in 100
year and others: our own simulation, `town3d/moorooka/floods.json`, not council data, still behind its notice, which now comes
when you choose one), then, under Brisbane City Plan flood overlay:

| Item | What it is | Source (Brisbane City Council open data) |
| --- | --- | --- |
| Flood planning areas | The City Plan flood overlay's Brisbane River (1, 2a, 2b, 3, 4) and creek (1 to 5) flood planning areas, darker blue for 1 | `cp14-flood-overlay-brisbane-river-flood-planning-area`, `cp14-flood-overlay-creek-waterway-flood-planning-area` |
| Overland flow | The City Plan flood overlay's overland flow flood planning area | `cp14-flood-overlay-overland-flow` |

These two are still drawn by `council.mjs` (`toggle`, `isOn`), loaded the first time one is turned on; `cfg.floodLayers` in
`app.html` names them. The flood overlay is still in This spot's list of overlays.

**What's here** is a button in Explore Moorooka's top row (key L). Everyone sees it. Its list:

| Item | What it is | Source (Brisbane City Council open data) |
| --- | --- | --- |
| Stormwater | 4,129 pipes (council drains green, gully connections and roof water pale green), culverts, open drains, 2,722 gullies (pale squares), 1,306 manholes (dark discs), outlets (triangles), treatment devices | `stormwater-pipe-existing`, `stormwater-gully-existing`, `stormwater-manhole-existing`, `stormwater-end-structures-existing`, `stormwater-surface-drain-existing`, `stormwater-quality-improvement-device-existing`, `structures-culvert` |
| Sewer | 3,929 sewer mains (trunk sewers wider), 27 rising mains (pink), 3,207 manholes, pump stations, and 7,670 house connections (thin, close up only) | Urban Utilities GIS Open Data: `UU_Sewer_OpenData` layers 18, 25, 20, 27, 30 |
| Water | 4,694 water mains (trunk mains wider, recycled purple), 1,610 hydrants (yellow), 1,378 valves, 7,148 house connections, the Toohey Mountain and Tarragindi reservoirs and pump stations | Urban Utilities GIS Open Data: `UU_Water_OpenData` layers 21, 15, 33, 28, 25, 24 |
| For sale | A pink pin on each home for sale, seen from above in Free view. Tap one for its address, price and listing. This file only turns it on and off (`ctx.more`): `town3d/inverloch-sales.mjs` draws it | Not council data: the listings themselves, read one by one (`tools/moorooka/sales.csv`) |
| Lots | 8,242 lots (yellow), 3,396 units (pale, close up only), 1,124 easements (orange) | `property-boundaries-parcel` |
| Zoning | City Plan 2014 zones, coloured roughly as the City Plan colours them, with a key for what's in view | `cp14-zoning-overlay` |
| Heritage and character | State heritage places, local heritage areas, pre-1911 buildings, and the traditional building (neighbourhood) and dwelling house character overlays | `cp14-heritage-overlay-state-heritage-area`, `cp14-heritage-overlay-local-heritage-area`, `cp14-pre-1911-building-overlay`, `cp14-traditional-building-character-overlay`, `cp14-dwelling-house-character-overlay` |
| Power | High voltage lines (on the ground, and in the air close up, 24 m up only so they read as overhead), substations, and their easements | `cp14-regional-infrastructure-corridors-substations-high-voltage-*` |
| Street | 164 bus stops (amber squares) with the stop's name and kind, 26 traffic signals (orange triangles), 5 traffic cameras (grey discs), 791 parking signs (small squares: red for no stopping or parking, green for parking, blue for bus, taxi, loading and mail zones) with what each says and its days and times, and 22 clearways (pink) with their hours. Signs, stops, signals and cameras close up only | `brisbane-bus-stops`, `traffic-management-signal-locations`, `traffic-cctv-cameras`, `parking-sign-locations`, `parking-clearways` |
| Parks and paths | 9 public toilets (short lilac posts) with their hours and whether they're accessible or have a baby change, 41 drinking fountains (cyan discs), 16 bike racks (green squares), 88 stretches of bikeway (lime, as wide as the path) and 4 dog off-leash areas (orange outlines) | `public-toilets-in-brisbane`, `park-drinking-fountain-tap-locations`, `bicycle-racks`, `bikeway-sections`, `park-dog-off-leash-areas` |
| Phone towers | 16 sites where a mobile network has equipment (tall cyan posts, as tall as the highest antenna): which networks (Telstra, Optus, TPG, nbn), which of them have 5G there (a device in the 3.4 GHz or 26 GHz band), the highest antenna, and the register's name for the site | The ACMA's Register of Radiocommunications Licences (not council data): `tools/towers/build.py` |
| See the pipes through your camera | Opens [See the pipes](../../../ar/README.md) over the model: the AR view of the same stormwater, water, sewer and power, at where you are | the above |
| This spot | Where you stand (or the + in the middle of the screen when flying): the lot's address, lot and plan and area (on a road or footpath, the nearest lot), units, easements, the zone, every overlay there, and the nearest stormwater pipe, gully and manhole with their size, depth and invert levels. With Street, Parks and paths or Phone towers on, the nearest of each of those too (the nearest two towers within 2 km), each getting a turn on the card | the above |

## LiDAR

The LiDAR button (the dots beside What's here, key 0; Ash, 12 December 2026: "I want the lidar to work like it does in logan"):
Queensland's 1 m LiDAR ground, a 600 m square where you are in place of the model, from every survey (Brisbane 2009, 2014 and 2019),
coloured by the latest aerial photo, by height or by change, in this card. `council.mjs` makes it from `town3d/lidar/lidar.mjs`
(its README has the rest). LiDAR and aerial photo: © State of Queensland.

## The site check

Ash, 3 December 2026: "Can you check if all these same features can be added to moorooka?" (Logan's Services, with its lot
overlays and Site report), then "Yes". **This spot** now also gives, for the lot you stand on or look at:

- **Ward** (Brisbane's wards, as Logan gives its council division) and the **neighbourhood plan**, with its precinct and
  sub-precinct where there is one.
- **Every City Plan overlay over the lot**: 39 overlay layers (airport environs, biodiversity, bushfire, coastal hazard, character,
  critical infrastructure, flood, heritage, industrial amenity, landslide, acid sulfate soils, regional infrastructure, road and
  streetscape hierarchy, significant landscape trees, transport air quality and noise, waterway corridors, wetlands) and the Local
  Government Infrastructure Plan's trunk parks, channels and planned road, bikeway and park projects. On the card it's a count (a
  phone) or the overlays' names (a computer).
- **The Site report**, under This spot in the list: the whole of it (address, lot and plan, area, zone, neighbourhood plan, ward,
  every overlay by group, infrastructure plan items, easements, the nearest stormwater), links to Development.i for the lot's
  development applications and to City Plan online for council's own property report, the data's dates, and **Copy this report**.

Brisbane publishes the overlays as map layers, not as a list for each lot (Logan's property report data has the list), so
`tools/council/planning.py` works it out: an overlay counts for a lot when it covers at least 1% of it (or 10 m², if that is
less), so a sliver where two boundaries were drawn a little apart doesn't count. The road layers are lines down the middle of the
road, so they count for the lots within 12 m: the ones on that road. The ward and neighbourhood plan are the ones covering most of
the lot. It writes `planning.json`: each lot's row (ward, plan, precinct, sub-precinct, then its overlay items), stored once per
different row and looked up by the lot's place in `lots.json` (so it must be made again whenever `lots.json` is). The source
layers' dates are in `index.json` (`planning`).

**Development applications** aren't in Brisbane's open data, so the report links to Development.i, council's own search, with
the lot to look up. It is not council's property report: City Plan online has that, and the report says so.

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
- **Phone and nbn cables, and streetlights.** Telstra's and nbn's cables, pits and ducts aren't published (only through a Before You
  Dig Australia enquiry), and Brisbane doesn't publish its streetlights. Phone towers are shown instead (Ash, 3 December 2026: "Can
  you shown nbn lines, telephone lines or anything else?", then "Do what you reckon").
- **Energex's 33 kV and up network** (its Distribution Annual Planning Report map). Energex allows its planning material to be
  reproduced for personal, in-house or non-commercial use only, so it isn't copied here.
- **Development applications.** Not in Brisbane's open data portal as a map layer: the Site report links to Development.i instead.
- **Some stormwater pipe materials.** Half the pipes have none recorded, and three codes (S, CSC, SUPVC) aren't explained with
  the data, so those are left out.

## Licence

Brisbane City Council's layers: © Brisbane City Council, Creative Commons Attribution 4.0 (data.brisbane.qld.gov.au). Water and
sewer: © Urban Utilities, from its GIS Open Data map (terms of use not yet published). Phone towers: the ACMA's licence to use its
register allows using, adapting and distributing what is made from it, with the words "Based on Australian Communications and Media
Authority information": the card says so while the towers are on, and so does Settings, About. Each layer's date is in
`index.json` and shown in the list.

## The files

| File | What it is |
| --- | --- |
| `council.mjs` | The menu and the drawing, loaded the first time What's here is pressed (`townServices` in `app.html`, with `svcMod`). Each layer's file is fetched the first time it's turned on, with a spinner on it in the list until it's in; the big ones are let go 30 s after they're off (sizes in `tools/council/sizes.md`) |
| `index.json` | The build date, and each source dataset with its date and licence |
| `storm.json` | Pipes, drains, culverts (lines), gullies, manholes, outlets and devices (points) |
| `lots.json` | Lots, units and easements, with address, lot, plan and area |
| `zones.json` | Zones and their codes |
| `overlays.json` | Flood planning, overland flow, heritage and character areas |
| `power.json` | High voltage lines, substations, easements |
| `uu.json` | Urban Utilities' sewer and water: mains, rising mains, manholes, pump stations, hydrants, valves, house connections, reservoirs |
| `planning.json` | The site check: each lot's ward, neighbourhood plan and City Plan overlays (`tools/council/planning.py`) |
| `street.json` | Bus stops, traffic signals and cameras, parking signs (with look-up lists of what they say and when) and clearways (`tools/council/street.py`) |
| `parks.json` | Public toilets, drinking fountains, bike racks, bikeways and dog off-leash areas (`tools/council/street.py`) |
| `towers.json` | The phone towers: x, z (decimetres), highest antenna (m), networks and 5G networks (bits in the order of `nets`), the register's name for the site (`tools/towers/build.py`) |

Points are in the model's metres (x east, z south from `town.json`'s `meta.origin`) as decimetres: a line or ring is its
first point, then each step from the one before.

To build them again: `python3 tools/council/fetch.py RAW` (downloads to RAW, not committed), then
`python3 tools/council/build.py RAW town3d/moorooka/council`, then `python3 tools/council/planning.py RAW2` (the site check: it reads
the new `lots.json` and adds its dates to the new `index.json`, so it always comes after), then `python3 tools/council/street.py RAW3`
and `python3 tools/towers/build.py spectra_rrl.zip` (each adds its own dates to `index.json`: run them after `build.py` too; the ACMA
file is the one at https://cdn.acma.gov.au/rrl/spectra_rrl.zip, and the same run makes Logan's towers), and bump `?v=` in `svcMod` in `app.html` if `council.mjs`
changed (the data files are fetched with `?v=` the build date). Test the street, park and tower rows with `node tools/towers/check.cjs`, and the sticks with
`node tools/sticks/two-finger.js moorooka <site> 0.5 services` (it turns the main layers on first).

## Who can see it

Everyone in Moorooka (`svcAll` in Moorooka's settings in `app.html`), because Flood is in it. To make the council layers
Ash's only, the Flood button would need to come back out of the menu for everyone else.
