# Anderson Inlet, as satellites saw it in late 2026

Ash, 26 December 2026: "More detail to the inlet in Inverloch plz". This makes the inlet's part of the town's ground: how high it is (`town3d/height.png`),
what colour it is (`ground.webp`, `ground-2k.webp`), the woodland round it (the `trees` in `town.json`) and where the dune grass is (`MARRAM` in
`town3d/inverloch-estuary.mjs`). How the sand and the water look from near by is `apply_inlet` in `tools/lidar/model_lidar.py`.

It was a flat grey basin with a few smooth lumps in it, from a height survey that couldn't see through water.

## Where it comes from

- **The banks.** Sentinel-2, 42 passes from October 2025 to 22 December 2026, each matched to the tide at that minute (`town3d/inverloch-tide.mjs`). How often a spot is
  under water says how high it is. Contains modified Copernicus Sentinel data 2025-2026. The banks move, so the passes since 10 July 2026 count most.
- **The channels.** The water's colour, set against the 3,912 depths in Gippsland Ports' survey of the entrance (29 October 2025). Checked against that survey, the depth is right to
  about 0.3 m half the time, and 0.03 m off in the middle. The survey was only measured from: none of its drawing is in here.
- **The dry sand.** Point Smythe's spit and the bar in front of Ayr Creek's lagoon are the same passes'. How tall the dunes on them are is a guess, from how much grass they hold.
- **What's by eye.** The lagoon's depth and its level (0.86 m), the sand waves drawn on the banks, and the dredged hole's depth. The hole itself (about x 1100 to 1370, z 390 to 645) shows
  in passes since July 2026. The port had a dredge working in the inlet from 30 April 2026 (Notice to Mariners 251(T) of 2026), which gives no spot, so what dug it is an inference.
- **The trees.** Dark, green spots in the passes that had few trees in `town.json`: 2,572 along the shore and 3,117 mangroves, on ground the tide reaches.

Heights are the town's own (0 is the middle of the tide). A bank's height on the tide table, H, is drawn at `-0.7 + (H - 0.05) x 0.482`, so it shows in the game when the real one does.

Left as they were: the boat ramps, the jetty, Rescue 31's berth, Screw Creek above its mouth, the town's own beach above the tide, and the edges where the wider ground joins.

## To run it again

From an empty folder, with `REPO` set to this repository and the town's pictures as they were before in `was/`
(`git show 8eaf4d14:town3d/height.png > was/height.png`, and the same for `ground.webp`, `ground-2k.webp` and `town.json`). The port's survey goes in `gp/`, turned
into words with `pdftotext -bbox`. In this order:

`s2list` finds the passes, `s2get` fetches them, `thumbs` works out their tides, `cur` reads the town's pictures, `s2fit`, `em2` and `em3` find the banks, `sound` reads the survey, `bed`
the channels, `smooth`, `build1`, `build2` and `build3` join it all to the town, `wood` and `trees` do the trees, `waves2` and `paint2` paint it, `surf` finds where the sea breaks,
`emit town3d/` writes the pictures, `marram` the dune grass, `apply_trees was/town.json town3d/town.json` the trees. (`comp`, `ground` and `s2view` are shared, and `depth` checks the depths.)

Then raise each `?v=` in `app.html` (the first 8 of the file's sha256) and run `tools/ground/inverloch/restamp.py <the ref before>`.
