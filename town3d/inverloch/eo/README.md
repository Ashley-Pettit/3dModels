# Inverloch's Satellite button (Layers since 12 December 2026)

Ash, 10 December 2026: "Can you add pipes and satellite into Inverloch?".

- **Satellite**: Sentinel-2 true colour, 10 m, seven clear days (2019 to 2026).
- **Heat**: Landsat 8 and 9 surface temperature, six clear days, coloured against that day's spread across the town.
- **Moisture**: Sentinel-2 NDMI, 20 m, the same days as Satellite.

`tools/eo/inverloch/fetch.py town3d/inverloch/eo` fetches them all over the Inverloch model's box (town3d/town.json's meta bbox) from
Microsoft Planetary Computer and writes `eo.json`. `eo.mjs` is the list and the date slider, read by Logan's services.mjs (Inverloch's
Services, `cfg.eo`) and laid on the ground by the Inverloch model's `setOverlay` (ai-forge `terrainOverlay`, model v73 on). Logan's
ground change and Inspect are Queensland's, so Inverloch has neither.

**On the bare ground in Free view** (12 December 2026; Ash: "Check how lidar and sat works in inverloch. feels buggy"): a layer
is laid on the model's ground, and in town the roads, paving and buildings stood over it, so turning one on barely changed anything
there. Now, as Logan's, the model goes while a layer is on in Free view (`setBare`, patched into the model by
`tools/lidar/model_lidar.py`: the ground, the sky and the lights alone, and no shadows from what's gone) and comes back in Explore,
when the layer goes, or while the LiDAR is on. Sentinel-2 is 10 m to the pixel, so the satellite picture is soft from close up.

**LiDAR here** (under In 3D, and the LiDAR button; Ash, 12 December 2026: "I want the lidar to work like it does in logan"): Geoscience
Australia's 5 m LiDAR ground, a 600 m square where you are in place of the model, coloured by height or by the latest Satellite
picture here. It's `town3d/lidar/lidar.mjs` (its README says where the ground comes from and why it isn't 1 m), made by `eo.mjs`.

## Not in the Layers list (12 December 2026)

Ash, 12 December 2026: "Inverloch remove satitile". Satellite, heat and moisture are no longer offered in Inverloch's Layers list
(`SHOW_LAYERS = false` in `eo.mjs`). The module still loads for the LiDAR button, whose points are coloured from the latest
satellite picture. The pictures and `eo.json` stay, so setting `SHOW_LAYERS` back to `true` brings the layers back.
