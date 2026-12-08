# Logan's satellite, heat, moisture, ground change and spot evidence

Part of Explore Logan's **Services** list (Ash's only, like the rest of Services). Ash asked for it on 7 December 2026 to make
this true of Logan 3D: "LiDAR, road imagery and satellite information can be accessed through an integrated spatial view,
allowing staff to efficiently retrieve evidence and monitor defects, displacement, heat and moisture risks".

Everything here is public data. Nothing is generated or guessed. It is a guide only and not endorsed by Logan City Council.

## Where it is

**Satellite**, its own button in Explore Logan's top row, beside Services (a satellite dish; on a phone the dish alone, with a gold
ring and a New tag until it's first opened). Ash, 7 December 2026: "On logan only, make these features more prominent on explore".
Same audience as Services: Ash's only (`townServices` in `app.html`, `cfg.eo` on Logan's entry in `TOWNS`). The Services list no
longer repeats any of it (Ash, 9 December 2026: "Pipes and satitile repeat features"); where there's no Satellite button (beta),
its part is in the Services list as before.

## What's in the list

The list only turns things on. What's on shows on the screen, in the card under the top buttons, with its controls and an **X**
to turn it off (Ash, 9 December 2026: "The ground change slider should be in the main part of the app when ground change is
selected. Same with temp, moist etc" and "If something. Like moisture is on I want an x to close"). On a phone the list closes
once something is turned on, so you can see it.

- **Inspect** (one switch, was Tap to inspect and Evidence here: "Tap to inspect and evidence viewer, should they be merged?"):
  tap any spot on the ground for its evidence. On the screen: **Here**, for where you stand or the + in the middle of the
  screen, and an X. A tap that only closes a list, or with an admin map tool out, doesn't inspect.
- **Over the ground**, one at a time:

| Layer | What it shows | Dates | Source |
| --- | --- | --- | --- |
| Satellite | True colour photo, 10 m | 24 Jul 2017, 5 Jan 2020, 13 Aug 2022, 22 Jul 2024, 20 Dec 2025, 20 Sep 2026 | Copernicus Sentinel-2 L2A, via Microsoft Planetary Computer |
| Heat | Land surface temperature on a clear morning (about 10 am), 30 m (100 m sensor), coloured from that day's 5th to 95th percentile across the box | 6 Nov 2019, 27 Dec 2023, 22 Jul 2024, 30 Nov 2025, 25 Jan 2026 | Landsat 8 and 9 Collection 2 Level-2 (ST_B10), USGS, via Planetary Computer |
| Moisture | NDMI, (B8A - B11) / (B8A + B11), 20 m: brown dry or stressed, green healthy, blue wet | The Sentinel-2 dates | Sentinel-2 |
| Ground change | How far the ground rose or fell between LiDAR surveys, 13 m averages; changes under 0.4 m aren't drawn | 2009 to 2017, 2009 to 2023, 2017 to 2023 | Queensland LiDAR ground models (1 m DTMs), Queensland's elevation service |

  On the screen: the layer's name and date, a **date slider** (the picture changes when you let go), **See through** (half
  strength), its key and an X. The layer is drawn by the ground's own shader (`tools/logan/overlay.py`), so it lies exactly on
  the terrain at any distance and under the buildings.
- **LiDAR**, in Free view (Ash, 9 December 2026: "The LiDAR viewer should use the same controls as free view and stay in the main
  app, but change the model to instead be LiDAR", "In free view toggle model or lidar"): Queensland's 1 m LiDAR ground for a
  square round where you look (1 km, 1 m apart; on a phone 800 m, about 1.3 m apart), read live from the Queensland
  Government's elevation service (`DEM_TimeSeries_AllUsers`, `exportImage` as raw 32-bit heights), drawn as points in place of
  the model with Free view's own controls (`tools/logan/lidar.py` adds `setPoints` to the model). On the screen: **Model or
  LiDAR**, a **Survey** slider (every survey that covers the square: Logan 2009, 2013, 2017, 2021, 2023, and Brisbane's where
  they overlap), colour by **Photo** (the latest state aerial photo, `Basemaps/LatestStateProgram_AllUsers`), **Height** or
  **Change** since the first survey (red lower, blue higher, grey within 0.3 m), with hill shading, **Load the LiDAR here**
  once you look well away, and an X. Going into Explore turns it off. It replaces the LiDAR viewer page that was at
  `town3d/logan/lidar/` (Logan Central and Woodridge only); that address now sends you here.

## The evidence for a spot

A card over the model, filled in as each part arrives, with **Copy this evidence** (plain text, with the sources):

- **Ground height from LiDAR**: the bare-earth height in every Queensland LiDAR survey of the spot (Logan 2009, 2013, 2017,
  2021, 2023, and Brisbane's where they overlap), read live from Queensland's DEM time series (`getSamples`), and the change
  from the first to the latest. Surveys differ by about 0.15 to 0.3 m anyway, so less than 0.3 m is called no clear change.
- **Aerial photos of this spot**: every year of the Queensland Government's public aerial photography over the spot, newest
  first (up to 12), 160 m across, live from its `TimeSeries/AerialOrtho_AllUsers` service; tap one for 320 m. This is the
  road imagery: Logan's are 10 cm, so road surfaces, line marking and potholes over about 30 cm show.
- **From space**: a strip of the six satellite photos of the spot, then heat (and how far above or below Logan's middle
  that day), moisture and ground change at every date.
- **Floods**: whether each of Explore Logan's flood layers puts the spot under water, and how deep.
- **See it in LiDAR**: LiDAR round the spot in 3D (into Free view first if need be), looking at it.

Its X stays at the top as it scrolls, and Escape closes it before the list. Street-level photos are gone (Ash, 9 December 2026:
"No need for street view").

## What it can't do yet

- **Defects and road condition**: council's own asset register and road condition survey aren't public. If they come, the
  repository has to go private first (see the note at the bottom of the main README).
- **Displacement in millimetres** (InSAR): the ground change here is metre-scale, from LiDAR surveys years apart. Good for
  earthworks, cut and fill, erosion and filled land, not slow subsidence.
- **The raw LiDAR point clouds** (buildings, trees, wires): those come only by order from ELVIS. LiDAR in 3D uses the 1 m
  ground models made from them, so it shows the bare ground, not buildings or trees.

## Files

| File | What it is |
| --- | --- |
| `eo.mjs` | The layers, the list's part, Tap to inspect and the evidence card. Imported by `../services/services.mjs` |
| `eo.json` | The layers, their dates and each picture's spread of values (`tools/eo/index.py`) |
| `sat-<date>.webp`, `sat-<date>-2k.webp` | Satellite, 4096 x 3456 (about 13 m) and 2048 x 1728 for phones |
| `heat-<date>.png` | Surface temperature: 0 no reading (cloud), otherwise 1 + °C x 4 (to 63.5°C) |
| `wet-<date>.png` | NDMI: 0 no reading, otherwise 1 + (NDMI + 1) x 127 |
| `change-<from>-<to>.png` | 0 not in both surveys, otherwise 128 + change in decimetres (±12.7 m) |

All are north up over the model's own box, 152.775 to 153.315 E and 27.56 to 27.965 S, in latitude and longitude, the same
grid as the model's ground picture.

## Making them again

```
pip install pystac-client planetary-computer odc-stac rasterio
python3 tools/eo/sentinel2.py town3d/logan/eo 2017-07-24 2020-01-05 2022-08-13 2024-07-22 2025-12-20 2026-09-20   # about 40 s a date
python3 tools/eo/landsat.py town3d/logan/eo 2019-11-06 2023-12-27 2024-07-22 2025-11-30 2026-01-25              # about 6 s a date
python3 tools/eo/lidar_change.py town3d/logan/eo 2009 2017 2023                                                  # about 3 minutes
python3 tools/eo/index.py town3d/logan/eo
```

Pick dates with under 3% cloud over both Sentinel-2 tiles (56JMQ and 56JNQ) and check the script's "no data share" is 0:
some passes only clip the box (December 2019 left 18% of it blank).

If `eo.mjs` changes, raise `eo.mjs?v=` in `../services/services.mjs`, and that file's `services.mjs?v=` in `app.html`.

## Licences

- Sentinel-2: Copernicus data is free and open; credit "Contains modified Copernicus Sentinel data [year]".
- Landsat: public domain, USGS; credit appreciated.
- Queensland LiDAR ground models and aerial photos: © State of Queensland. Queensland makes LiDAR and SISP aerial photography three
  years old and over available for public use; confirm the licence with Queensland's spatial team before this is opened to everyone.
  The aerial photos and LiDAR heights in the evidence are shown live from Queensland's own services, not copied here.
