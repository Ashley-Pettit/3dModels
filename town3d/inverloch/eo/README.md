# Inverloch's Satellite button

Ash, 10 December 2026: "Can you add pipes and satellite into Inverloch?".

- **Satellite**: Sentinel-2 true colour, 10 m, seven clear days (2019 to 2026).
- **Heat**: Landsat 8 and 9 surface temperature, six clear days, coloured against that day's spread across the town.
- **Moisture**: Sentinel-2 NDMI, 20 m, the same days as Satellite.

`tools/eo/inverloch/fetch.py town3d/inverloch/eo` fetches them all over the Inverloch model's box (town3d/town.json's meta bbox) from
Microsoft Planetary Computer and writes `eo.json`. `eo.mjs` is the list and the date slider, read by Logan's services.mjs (Inverloch's
Services, `cfg.eo`) and laid on the ground by the Inverloch model's `setOverlay` (ai-forge `terrainOverlay`, model v73 on). Logan's
LiDAR, ground change and Inspect are Queensland's, so Inverloch has none of them.
