# Inverloch Soundshell

The Inverloch beta adds the Soundshell and the stone picnic shelter at The Glade. (The handoff's second shelter, the timber one, was taken out on 27 December 2026: the real one, the Lions', is `inverloch-lions-bbq.mjs`.) The source is the contributor's `Inverloch-Soundshell-3D-handoff.zip`, SHA-256 `83b382080aec4c6604eecbcfbd4ebd2cf37ccffbaad26e4f976a59ce8462204a`. The handoff attributes its blockout to the [market scene](https://inverloch-market-map.ben-john-pettit.chatgpt.site/) at revision `9e166d959a797a19f267e079c85537a3215e297a`. The trace is approximate.

The source shell centre `[9.348, 12.882]` fits the mapped Glade roof centre `[18.60, -178.55]`. The mapped roof axis supplies orientation. A uniform scale of 0.9649 and an X/Z rotation of −0.22557 radians also put the ends of the traced Esplanade centreline within 0.46 m of Explore's road. The closed side faces the foreshore. The steps and the shelter are placed from the Lions' drone photo now (see Market day). Coordinates are Explore metres.

Explore retains its terrain, Esplanade and mapped paths. The apron bridges the lawn and the curved edge of the level stage. The handoff's paths across the lawn, to the Soundshell and both shelters, were taken out on 23 December 2026 (Ash: "most of these don't exist"). The one real path, from the wooden stairs to the side of the Soundshell, is `town.json`'s ("there is one path here"). The steps come down onto the grass. The host fits the structures and walkable surfaces against the active terrain mesh, including after a graphics preset swap. Rails, stage sides, supports and shelter walls and furniture share the game's existing walk and vehicle collision. The previous Glade roaming aircraft location was moved off the stage.

To regenerate the two visual mesh groups from the handoff:

```sh
python tools/build-glade-mesh.py /path/to/Inverloch-Soundshell-3D-handoff.zip --output town3d/glade-soundshell-mesh.json
```

The runtime imports the shell and the shelter. Stairs, apron and paths are fitted locally. Keep the editable source and reference terrain in the original handoff.

## Foreshore walking route

The way from the Esplanade steps past the Soundshell to the foreshore is over the grass: nothing is laid along it, and on market day you walk round the ends of the rows. There's a directional post at the top of the steps and a **The yacht club's boat ramp** Jump to entry, on the sand at the foot of it.

The route uses stairs. The [Bass Coast Shire Pathways Register](https://www.basscoast.vic.gov.au/assets/general-downloads/Communications/Publications/Pathways-Register-June-2024.pdf#page=38) records connections within The Glade. A separate step-free alignment and its gradients remain unverified.

## Ground-level detail

The beta removes v52's overlapping packed building 5921 at the stone shelter. Its exposed foundation now has masonry courses and a cap. The shelter floor and walking collision use the same horizontal footprint. An apron mask blends the stage approach into the lawn. The benches, red and yellow lid bins, and low scrub follow the editable handoff details. Their dimensions and placement are approximate.

## Market day

Press the button at the foot of the Esplanade steps, or **Settings → The Glade → Market day** while walking. Market day starts off each time Explore opens. It adds generic canopies and trestles. No vendors or future event dates are assigned.

Every stall is where the [Inverloch Lions August 2026 site map](https://inverlochlions.au/market/) has it (Ash, 23 December 2026: "try to position the stalls more accurately for market day"). `glade-market-data.mjs` is written by `tools/inverloch/market_sites.mjs` from the stall finder's `src/data/market.json` ([inverloch-market](https://github.com/Ashley-Pettit/inverloch-market)): all 65 sites, measured peg to peg off the Lions' drone photo, with the photo pinned to the ground by the stall finder's GPS survey. Run it again after a new survey or site map. The handoff's own trace, used before, was about 5% too small: its sites were 2.9 m out on average and 6 m at the west end.

Checked against what Explore has from elsewhere: the Soundshell's roof (OpenStreetMap) is 1.3 m from the photo's, the picnic slab by site 26 1 m, and the Esplanade footpath about 1 m. The shared path's junction by site 63 is 4 to 7 m out, so the path moved to the photo's line (below).

All 65 go up. Nine couldn't at first, as something in the model stood in them, so those things moved to where the photo has them (Ash, the same evening: "Move things around accordingly"):

- **The bank.** It's shaped from Ash's 0.2 m contours, which had been laid about 8 m too far south-east. Moved, the gap they leave for the Esplanade steps is on the photo's steps, the one for the wooden stairs is on the photo's stairs, and the line round the Soundshell's pad goes round the Soundshell. The shift isn't quite even (4.4 m west and 6.9 m north at the steps, 2.4 m and 8.3 m at the wooden stairs) and fades to nothing at both ends of the bank. The coarse ground under them was out by as much, and moves with them. `apply_glade_bank` in `tools/lidar/model_lidar.py`: run it again after building the model.
- **The Esplanade steps (site 10):** foot at (12.5, -213.95), with the slab in front of it. The button's stand is beside it, in the 6 m the map leaves open between sites 9 and 10.
- **The stone shelter (1, 2 and 57):** 3.9 m west, with its bins on its north-east corner. The low scrub that came with the handoff is gone.
- **The timber shelter (22):** the real one since 27 December 2026, in a file of its own. The lawn is level with the stone one's floor now, so a short lip replaces its 4.8 m ramp.
- **Two trees (5 and 48):** one to the bush behind site 5, the other to the big leaning tree behind sites 60 to 62.
- **The shared path and the wooden stairs (63 to 65):** in `town.json` and `INV_STAIRS`. The path runs under a tree by site 65, so its line there is a guess, bent to pass the stall.

**Not from the photo:** heights, how many steps there are, and the shelters' roofs lean outwards in it a little (it's taken from one spot), so those two could be half a metre out. The photo also shows a gravel path past the stone shelter to the Soundshell. It was left out at first, as Ash had the lawn's paths taken out earlier that day. It's the one he says is there ("there is one path here"), so it's in `town.json` now, and all 65 sites clear it by 40 cm or more.

The canopies and tables stay level, while each leg meets the active terrain. The market's collision appears and disappears with the stalls. Activation waits until the player has moved clear of the occupied bays. The ways across the grass aren't kept clear of stalls any more: the Lions' map has stalls in them. The one real path, to the side of the Soundshell, is: the stalls stand along both sides of it.
