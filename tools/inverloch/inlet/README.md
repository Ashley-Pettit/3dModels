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
- **What's by eye.** How deep the lagoon is and its level (0.86 m), the sand waves drawn on the banks, and the dredged hole's depth. The hole itself (about x 1100 to 1370, z 390 to 645) shows
  in passes since July 2026. The port had a dredge working in the inlet from 30 April 2026 (Notice to Mariners 251(T) of 2026), which gives no spot, so what dug it is an inference.
- **The trees.** Dark, green spots in the passes that had few trees in `town.json`: 2,572 along the shore and 3,117 mangroves, on ground the tide reaches.

Heights are the town's own (0 is the middle of the tide). A bank's height on the tide table, H, is drawn at `-0.7 + (H - 0.05) x 0.482`, so it shows in the game when the real one does.

Left as they were: the boat ramps, the jetty, Rescue 31's berth, Screw Creek above its mouth, the town's own beach above the tide, and the edges where the wider ground joins.

## Ayr Creek's lagoon (`lagoon.py`)

Ash, 26 December 2026, of the first go at it: "Inverloch new lagoon looks a little too much like poo. It is a bit brown but not that bad. Also check the size is accurate", then "you must use only photos within last
year. You can enhance it a little bit if the real image looks like poo". It had been drawn by eye: a chocolate brown bed with a brown stain on the sand round it.

- **Its source** is one pass, Sentinel-2B's of 22 December 2026, cloudless, and nothing older. It lines up with Surf Parade to within about 5 m.
- **Its size.** The edge is half way, in the near infra-red, between the water and whatever's beside it there: 4.25 hectares, 443 m by 165 m, good to about 5 m along the edge. The first go was 3.9 hectares and 128 m across, with a sandy
  flat on the north side under water and a bulge on the south-east missing. As it's drawn now it's 4.2, 98% of it the same ground. The real one comes and goes with the rain: by the same measure 3.9 hectares on 20 February 2026 and
  9.5 on 1 August.
- **Its colour.** The pass has it (30, 33, 25) at the deep end and (44, 48, 30) in the arm, as sRGB: dark olive, a touch more green than red. The town's sea is drawn about twice as bright as the pass has it, and so is this, with a
  little more green and blue in it than it has, which is the enhancing Ash allowed. The sand's colour round it comes from beyond the old stain, with a green tinge where the pass has wet green flats.
- **Its water** (`LAGOON` in `tools/lidar/model_lidar.py`) is weak tea over the sand at the edge, olive, then nearly slate, stiller than the sea so that it holds the sky. Nothing shows through it from a quarter of a metre down, because the sea
  stands in the same hollow at high tide.
- **The bank under Surf Parade** stays as it was surveyed to within 5 m of the water: the timber stairs stand on it.

Run it last, over what the rest of these leave: `python3 lagoon.py was/`, with `was/` holding `height.png`, `ground.webp` and `ground-2k.webp` from `git show 293a9ad7:town3d/...`. It writes the three pictures, the water's sheet and the dune grass.
Then make the model file again from before the inlet went in (`git show 8a8484b3^:town3d/inverloch-model-v78-13cee243.js`) with `python3 tools/lidar/model_lidar.py`, which
leaves a file that already holds the patch alone, and `python3 tools/ground/inverloch/court_level.py`, whose tennis courts go in after it.

## To run it again

From an empty folder, with `REPO` set to this repository and the town's pictures as they were before in `was/`
(`git show 8eaf4d14:town3d/height.png > was/height.png`, and the same for `ground.webp`, `ground-2k.webp` and `town.json`). The port's survey goes in `gp/`, turned
into words with `pdftotext -bbox`. In this order:

`s2list` finds the passes, `s2get` fetches them, `thumbs` works out their tides, `cur` reads the town's pictures, `s2fit`, `em2` and `em3` find the banks, `sound` reads the survey, `bed`
the channels, `smooth`, `build1`, `build2` and `build3` join it all to the town, `wood` and `trees` do the trees, `waves2` and `paint2` paint it, `surf` finds where the sea breaks,
`emit town3d/` writes the pictures, `marram` the dune grass, `apply_trees was/town.json town3d/town.json` the trees, and `lagoon` puts the lagoon right (above). (`comp`, `ground` and `s2view` are shared, and `depth` checks the depths.)

Then raise each `?v=` in `app.html` (the first 8 of the file's sha256) and run `tools/ground/inverloch/restamp.py <the ref before>`.
