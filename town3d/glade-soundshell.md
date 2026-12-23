# Inverloch Soundshell

The Inverloch beta adds the Soundshell and two permanent picnic shelters at The Glade. The source is the contributor's `Inverloch-Soundshell-3D-handoff.zip`, SHA-256 `83b382080aec4c6604eecbcfbd4ebd2cf37ccffbaad26e4f976a59ce8462204a`. The handoff attributes its blockout to the [market scene](https://inverloch-market-map.ben-john-pettit.chatgpt.site/) at revision `9e166d959a797a19f267e079c85537a3215e297a`. The trace is approximate.

The source shell centre `[9.348, 12.882]` fits the mapped Glade roof centre `[18.60, -178.55]`. The mapped roof axis supplies orientation. A uniform scale of 0.9649 and an X/Z rotation of −0.22557 radians also put the ends of the traced Esplanade centreline within 0.46 m of Explore's road. The closed side faces the foreshore. The steps use a second local tie-in at the native upper path near `[14.28, -222.51]`. Coordinates are Explore metres.

Explore retains its terrain, Esplanade and mapped paths. The apron bridges the lawn and the curved edge of the level stage. The handoff's paths across the lawn, to the Soundshell and both shelters, were taken out on 23 December 2026 (Ash: "most of these don't exist"). The one real path, from the wooden stairs to the side of the Soundshell, is `town.json`'s ("there is one path here"). The steps come down onto the grass. The host fits the structures and walkable surfaces against the active terrain mesh, including after a graphics preset swap. Rails, stage sides, supports and shelter walls and furniture share the game's existing walk and vehicle collision. The previous Glade roaming aircraft location was moved off the stage.

To regenerate the three visual mesh groups from the handoff:

```sh
python tools/build-glade-mesh.py /path/to/Inverloch-Soundshell-3D-handoff.zip --output town3d/glade-soundshell-mesh.json
```

The runtime imports the shell and shelters. Stairs, apron and paths are fitted locally. Keep the editable source and reference terrain in the original handoff.

## Foreshore walking route

The way from the Esplanade steps past the Soundshell to the foreshore is over the grass: nothing is laid along it, but it's kept clear of stalls on market day. There's a directional post at the top of the steps and a **The yacht club's boat ramp** Jump to entry, on the sand at the foot of it.

The route uses stairs. The [Bass Coast Shire Pathways Register](https://www.basscoast.vic.gov.au/assets/general-downloads/Communications/Publications/Pathways-Register-June-2024.pdf#page=38) records connections within The Glade. A separate step-free alignment and its gradients remain unverified.

## Ground-level detail

The beta removes v52's overlapping packed building 5921 at the stone shelter. Its exposed foundation now has masonry courses and a cap. The shelter floor and walking collision use the same horizontal footprint. An apron mask blends the stage approach into the lawn. The benches, red and yellow lid bins, and low scrub follow the editable handoff details. Their dimensions and placement are approximate.

## Market day

In the beta, open **Settings → The Glade → Market day** while walking. Market day starts off each time Explore opens. It adds generic canopies and trestles based on the [Inverloch Lions August 2026 site plan](https://inverlochlions.au/market/), using the approximate traces in the original handoff. No vendors or future event dates are assigned.

`glade-market-data.mjs` retains all 65 traced frontages. The beta places a subset with room for the Esplanade steps, foreshore paths, shelter entries and park fixtures. The canopies and tables stay level, while each leg meets the active terrain. The market's collision appears and disappears with the stalls. Activation waits until the player has moved clear of the occupied bays.
