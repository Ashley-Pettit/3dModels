# Logan's Services and site check layers

What is under and over the city, laid over the Logan 3D model from published open data: water, sewer and stormwater
drainage, the transmission lines and substations, and the petroleum pipeline licences. Ash asked for it on
1 December 2026: "I want you to include all the things developers would want like pipes, electricity etc".

On 2 December 2026 he asked for more of what was recommended ("Add more that you recommend"), so the same list now
holds a **site check**: lot boundaries with each lot's zone and planning overlays, easements, and the development
applications council is assessing. See [The site check](#the-site-check) below.

Everything here is real, published data moved into the model's coordinates. Nothing is generated, guessed or filled
in, unlike the model's parked cars and street lights. Where a source leaves something blank, or holds a placeholder,
it is left out and the app says nothing about it.

It is a guide only. It is not surveyed, it is not complete, and it is not endorsed by Logan City Council. The app
says so for as long as a layer is showing, and points to Before You Dig Australia. Nobody should dig or design from it.

## What it shows

**Services** is a button in Explore Logan's top row (the pipe icon, after Flood). It lists four layers to turn on
and off, and **What's here**.

| Layer | What is in it | Source, and its date |
| --- | --- | --- |
| Water (blue) | 109,871 mains (2,736 km), 29,115 hydrants, 26,159 valves, 26 reservoirs, 39 pump stations | Logan City Council open data, Water Information, 30 November 2026 |
| Sewer (red; rising mains pink) | 68,905 gravity sewers (2,588 km), 3,711 rising mains (198 km), 62,807 maintenance holes, 218 pump stations | Logan City Council open data, Sewerage Information, 30 November 2026 |
| Stormwater (green) | 91,160 pipes and culverts (2,036 km), 6,123 surface drains, 83,259 pits, 10,084 headwalls, 303 gross pollutant traps and other devices, 497 treatment basins and swales | Logan City Council open data, LCC Stormwater Infrastructure, 24 November 2026 |
| Power and gas (orange; pipelines yellow) | 63 transmission lines (110, 132 and 275 kV), 24 substations, 5 power stations, 3 petroleum pipeline licences | Geoscience Australia, National Electricity Infrastructure, revised 19 November 2025; Queensland Government, petroleum pipeline licences |

Pipes and lines are flat ribbons laid just over the ground, wider for bigger pipes. Hydrants are pale blue discs,
valves dark blue diamonds, sewer maintenance holes pale red discs, stormwater pits pale green squares and headwalls
dark green triangles. Reservoirs, pump stations, treatment devices, substations and power stations are posts you
can see from a distance. Overhead transmission lines are also drawn in the air, 24 m up (32 m for 275 kV): those
heights are only there so the line reads as overhead, they are not the conductors' real heights.

From higher up the ribbons are drawn wider so they can still be seen, in six steps up to 900 m (close enough
together that the thinnest pipe stays about four pixels wide). From about 900 m up only the
trunk mains show (water and sewer mains marked Trunk or 300 mm and over, rising mains 150 mm and over, stormwater
900 mm and over or box culverts 1.2 m wide and over, and open drains), and from about 7.5 km up only the biggest
of those.

Zooming never empties the map (Ash, 2 December 2026: "When I zoom in close the pipe lines disappear"). When a
different width step or the tiles take over, what is already drawn stays until what replaces it has been laid (for
up to 6 seconds), the pieces nearest the middle of the view are laid first, and how far out the pipes are drawn
grows with your height (5.5 times it, between each step's limits) instead of jumping. Before, zooming in from the
city-wide view took the trunk mains off at once and laid the street pipes one piece a frame in file order: the
view sat empty of pipes for about 160 frames.

**See the pipes through your camera**, first in the list, opens [See the pipes](../../../ar/README.md) over the model: the same
water, sewer, stormwater, power and pipelines drawn over the phone's camera, at where you are (Ash, 2 December 2026: "Add this to
Logan"). For everyone, like the rest of Services.

**What's here** lists the nearest pipes to where you stand, or to the cross in the middle of the screen when
flying: size, material, the year laid, and a sewer's invert levels. It gives the nearest of each kind, a second
where two different pipes are close (a trunk main beside a street main), then anything else nearby.

## Satellite, LiDAR and evidence

Ash, 7 December 2026, for "LiDAR, road imagery and satellite information can be accessed through an integrated spatial view,
allowing staff to efficiently retrieve evidence and monitor defects, displacement, heat and moisture risks": a part of the list
of its own, from `../eo/eo.mjs`, which this module imports when it starts (if it can't load, the rest works as before). Satellite,
Heat, Moisture and Ground change layers laid over the ground with a date slider each, Tap to inspect and Evidence here (a spot's
LiDAR heights in every survey, its aerial photos year by year, heat, moisture, ground change and floods), and the LiDAR viewer
for Logan Central. See [its notes](../eo/README.md).

## Street, Parks and paths, and Phone towers

Ash, 3 December 2026: "Can you shown nbn lines, telephone lines or anything else?", then "Do what you reckon". Phone and nbn cables
aren't published (below), so these three layers are what is:

| Layer | What is in it | Source, and its date |
| --- | --- | --- |
| Street (amber) | 42,391 Energex streetlights (thin yellow posts) with Energex's pole number, the one to give when a light is out; 2,429 of council's own lights (paler posts) with their use, lamp, wattage and pole height; council's 471 bus stops (amber squares; Translink has many more); 122 traffic signals (orange triangles) with where they are; 12,588 stretches of footpath (1,512 km, grey, as wide as the path) with their surface, width and year | Logan City Council's map layers Energex LCC Street Lights and LCC Lighting (3 December 2025), Bus Shelters (13 February 2025), LCC owned Traffic Signals (August 2018), Footpath RIP as owner (6 June 2024) |
| Parks and paths (green) | 155 public toilets (short lilac posts) with what kind of place and the address; 123 bike and walking trails (88 km, brown) with their name, park, use, difficulty and length | LCC_Toilets (20 June 2023), Map of bike trails managed by LCC (22 November 2023) |
| Phone towers (cyan) | 492 sites where a mobile network has equipment (tall posts, as tall as the highest antenna): Telstra on 262, Optus on 280, TPG on 232, nbn on 26; which of them have 5G there (a device in the 3.4 GHz or 26 GHz band); the highest antenna; and the register's name for the site | The ACMA's Register of Radiocommunications Licences, as at 3 December 2026 (`tools/towers/build.py`) |

- **What's here** gives the nearest of each (the nearest two towers within 2 km; one on a phone, without the site's name, to keep the
  card short). A trail you're close to gets a label with its name on the map, as the pipes do.
- Streetlights, bus stops, signals and toilets show close up (under about 320 m), like the pipes' fittings; footpaths and trails up to
  about 900 m; the towers from anywhere.
- The street and park layers are tiles like the pipes' (`k/` and `p/`), made by `tools/services/street.py`, which fetches its own
  layers. They carry their own build date in `index.json` (`themes[].built`), so the pipes' tiles aren't fetched again when they change.

## The site check

Two more layers in the same list, read through What's here:

| Layer | What is in it | Source, and its date |
| --- | --- | --- |
| Lots, zoning and easements (white; easements violet) | 147,024 lots (from 167,182 records: the source repeats a lot for each of its addresses), each with its lot and plan, up to two addresses, area, zone, precinct, local plan, council division and which of 85 overlays apply. 19,211 easements with their plan and area | Logan City Council, Property Report (LPS2015 v9.2), as at 3 September 2026, and Easements, as at 1 December 2026 |
| Development applications (magenta posts) | The 1,022 applications council is assessing that have a place on the map (38 have none, or sit outside it): number, type, description, status, assessment category, lodged and decision-due dates, address, lot and plan, and the link to council's own page for it | Logan City Council open data, Undecided Development Applications, as at 30 November 2026 |

- **The overlays** are council's own flags on each lot: 64 Logan Planning Scheme 2015 overlay map items (flood risk
  areas, bushfire hazard, landslide, acid sulphate soils, vegetation and biodiversity, waterways and wetlands,
  heritage, powerline and pipeline corridors, airport surfaces, transport noise, and so on), 19 Local Government
  Infrastructure Plan items (existing and proposed trunk water, sewer, stormwater, roads, parks and community
  facilities) and the two notes council keeps about linear environmental features. Their names are council's own
  words, with the "OM - 05.04 - " prefix moved to the front as a code.
- **What's here** names the lot under you (or under the cross when flying), drawn bold in yellow: lot and plan,
  address, area, zone and division, how many overlays, any easement over the spot, and the applications on the lot
  or close by. It is kept short because the middle of the view sits under it on a phone.
- **The Site report**, in the list under What's here, is the whole of it: every overlay by name and code, every
  easement over the spot, up to eight applications each with a link to council's page, the nearest services, and
  the dates of the data. **Copy this report** puts it on the clipboard as plain text.
- **No applicant's name is kept or shown.** The source has one. `tools/services/fetch.py` never asks for that
  field, so it is not in the downloaded data either.
- Lots are drawn up to about 320 m above the ground. Higher than that there are too many to read, and the card
  says to fly lower. Applications show from any height.
- Checked against council's live service on 2 December 2026: 36 lots picked at random matched exactly (lot and plan,
  area, zone, precinct, division and every overlay flag), and so did three spots read in the app (a house lot in
  Logan Central, a centre lot with an application on it, and a 2 ha lot under an easement).

## What is left out, and why

- **Street-level power lines.** Energex publishes its poles, pillars, low voltage, 11 kV and 33 kV network, but under
  terms that allow internal, non-commercial use only and forbid redistributing it or building products from it. So
  it is not here. The list links to the Look up and Live map instead (lookupandlive.com.au, which shows the Energex
  network). Energex can license the data (gisdata@energyq.com.au).
- **Telecommunications cables and the gas distribution network.** Not published as open data: Telstra's and nbn's cables, pits and
  ducts are only available through a Before You Dig Australia enquiry, and nbn publishes only its coverage areas. The phone towers
  are shown instead.
- **Energex's 33 kV and up network** (its Distribution Annual Planning Report map). Energex allows its planning material to be
  reproduced for personal, in-house or non-commercial use only, so it isn't copied here.
- **Street furniture's names and numbers beyond these.** A footpath's surface code STCO isn't explained with the data, so it is shown
  as STCO; a trail's access code F isn't either, so it is left blank. Trails' use FAL is shown as council has it.
- **Stormwater invert levels.** In council's data they are a mix of levels and depths (thousands are between 1.0 and
  1.4), with nothing to say which is which.
- **Reservoir volumes.** The source holds a placeholder (999) for all but one.
- **Placeholders.** 0, -999 and 999 mean "not recorded" in the sources, and a few records hold something else
  entirely (an invert level of 25185). A level is kept only if it could be one in Logan (-20 m to 400 m, and not 0),
  a diameter only if it is over 0 and no more than 4000 mm, a pit's depth only up to 15 m. In the app a sewer's
  level is shown only when it also sits within reach of the model's ground at that spot (no more than 4 m above it
  or 40 m below).
- **Removed and retired sewers** (1,041 gravity, 311 rising). Only existing and newly constructed ones are kept.
- **Decided development applications** (about 30,000). Only those council is still assessing are here.
- **Zoning as coloured areas.** The zone is given in words for the lot under you, with a coloured chip. The lots
  themselves are white outlines, so they read over the map and under the pipes.
- **A lot's third and later addresses.** A lot with many (a unit block has one for each unit) keeps its first two
  and a count of the rest.
- **Lots outside the model's box**, and the 38 applications with no place given.

## Licences

- Most datasets on Logan City Council's open data portal state Creative Commons Attribution 3.0 Australia.
  The Water Information, Sewerage Information and LCC Stormwater Infrastructure items are published through that
  portal (council's own page on water and sewerage development sends people there to download them) but do not
  state a licence on the items themselves. Worth confirming with Logan Water's asset team before this is opened
  to everyone.
- The site check: Undecided Development Applications states Creative Commons Attribution 3.0 Australia. Property
  Report (LPS2015 v9.2) and Easements are public map layers of council's with **no licence stated** on them, and they
  are not tagged as open data. Confirm with council (Ash can, from the inside) before this is opened to everyone.
- Geoscience Australia, National Electricity Infrastructure: © Commonwealth of Australia (Geoscience Australia),
  Creative Commons Attribution 4.0.
- Petroleum pipeline licences: © State of Queensland, Creative Commons Attribution 4.0.
- Street, and Parks and paths: Logan City Council's public map layers, with **no licence stated** on them (the streetlights are
  Energex's assets, mapped by council). For everyone, like the rest of Services.
- Phone towers: the ACMA's licence to use its register allows using, adapting and distributing what is made from it, with the words
  "Based on Australian Communications and Media Authority information". The list says so, and so does the Site report when the
  towers are on.

The app credits all of them in Settings, under About.

## Who can see it

Everyone, since 10 December 2026 (Ash: "Make it so anyone can see these btns"; `townServices` in `app.html` sets
`btn.hidden = false`). It was Ash's only before then. Logan's **Satellite** button (the satellite and evidence part of this list on
a button of its own, `cfg.eo`) is the same. The Logan LiDAR Viewer (`logan-lidar/`) shows the same layers to everyone too (Ash, 12
December 2026: "Anyone to see services").

## The files

| File | What it is |
| --- | --- |
| `services.mjs` | The layers themselves: reading, drawing and What's here. Fetched the first time the button is pressed |
| `index.json` | What there is: layers, their fields and look-up lists, which tiles exist, the dates |
| `w/`, `s/`, `d/` | Water, sewer and stormwater in 1024 m tiles (`TX_TZ.json`, TX and TZ being x and z over 1024, rounded down), read as you move. 1,655 files, 16 MB |
| `overview.json` | The trunk mains, thinned, for the view from high up. Read only from 900 m up |
| `facilities.json` | Reservoirs, pump stations and stormwater devices |
| `energy.json` | Transmission lines, substations, power stations and pipeline licences |
| `site.json` | The site check's look-up lists (zones, precincts, local plans, overlays, suburbs), which lot tiles exist, the dates. Read when the Services button is first pressed |
| `l/` | Lots and easements in the same 1024 m tiles. 1,032 files, 19 MB |
| `da.json` | The development applications. Read when that layer is turned on |
| `k/`, `p/` | Street, and Parks and paths, in the same 1024 m tiles (`tools/services/street.py`). 724 files, 2 MB |
| `towers.json` | The phone towers: x, z (decimetres), highest antenna (m), networks and 5G networks (bits in the order of `nets`), the register's name for the site (`tools/towers/build.py`). Read when that layer is turned on |

A tile holds each layer's rows. A line's row is its fields, then its points as whole decimetres from the tile's
corner: the first point, then steps from one to the next. A point layer is one flat list: x, z, then its fields.
Words (materials, uses, owners) are numbers into the look-up lists in `index.json`; 0 is "not recorded".

A lots tile (`l/TX_TZ.json`) holds `lots` (the lots whose middle is in the tile, in an order that keeps neighbours
together), `vis` (copies of lots that only reach into it, or are bigger than a tile, kept to answer "which lot is
this?"), `out` (the stretch in this tile of the outline of each lot bigger than a tile, to draw), `ease` (easements)
and three look-up lists of its own: `plans`, `streets` and `combos`. A lot's row is its lot number, plan, area in
square metres, combo, addresses (how many, then number, street and suburb for the first two) and then its outlines
as whole decimetres from the tile's corner. A combo is the council division, the zoning (a number into `zonings` in
`site.json`) and the overlays that apply (numbers into `overlays` there).

## How the app uses it

`townServices` in `app.html` is only the button. It imports `services.mjs` the first time the button is pressed, so
Explore opens exactly as it did and nothing here is fetched until someone asks.

- It draws with `model.addParts`, as the GPS line does, 0.7 m over the ground. The model draws its roads and
  driveways a little over the terrain: at 0.3 m the ribbons were hidden under the driveways.
- It makes small pieces (240 pipes, 1,200 fittings, 900 trunk mains, 120 lots or 120 applications at most): one a
  frame, and more in the same frame only while they come cheap, and never more than one while a thumb is down on a
  phone. So nothing stalls. The slowest piece took 14 ms in testing on a software renderer.
- A lot is found by its tile, then its box, then a point-in-outline test, twice a second while What's here is on.
  Only the chunks of lots within reach of where you are (or look) are drawn, not whole tiles.
- It adds no touch or pointer listener to the view or the sticks. It reads where you are once a frame. The only
  listener is a passive one on the page that closes the list.
- It rests during a boss fight or a race.
- Taking a part out now also forgets it (`townModelPair` in `app.html`), so tiles laid and lifted as you move are
  not kept, or made again when the sharper model swaps in.

Test it with `node tools/sticks/two-finger.js logan <site> 0.5 services`, which turns every layer on before the
fingers go down. `node tools/towers/check.cjs` checks what
What's here says for Street, Parks and paths and Phone towers in both towns, at phone and desktop sizes.

## Updating the data

```
python3 tools/services/fetch.py /tmp/logan-services-raw     # about 4 minutes, 410 MB, not committed
python3 tools/services/build.py /tmp/logan-services-raw     # writes the pipes, power and gas into this folder
python3 tools/services/site.py /tmp/logan-services-raw      # writes the site check: site.json, l/ and da.json
python3 tools/services/street.py /tmp/logan-street-raw      # fetches and writes Street, and Parks and paths: k/, p/ (about 20 seconds)
python3 tools/towers/build.py spectra_rrl.zip               # the phone towers, for Logan and Moorooka
```

`build.py` keeps the themes `street.py` and `tools/towers/build.py` add to `index.json`, so they can be run in any order. The ACMA's
own download addresses may refuse a server; the copy at https://cdn.acma.gov.au/rrl/spectra_rrl.zip (about 70 MB, updated daily)
works.

The two are separate, so the applications (which change daily) can be made again without touching the pipes:
delete `da_undecided.json` from the cache folder, run `fetch.py`, then `site.py`. The lots are about 285 MB of the
cache folder.

`fetch.py` leaves a layer it already has alone, so delete the folder to fetch everything again. Tiles and the
other data files are fetched with the build date on their address, so new and old never mix. If `services.mjs`
changes, bump `services.mjs?v=` in `app.html`.

Council's layer addresses could change (the open data portal names them by service). If `fetch.py` fails on one,
look it up at https://data-logancity.opendata.arcgis.com/.
